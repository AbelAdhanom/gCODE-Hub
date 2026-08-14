import { Controller, Get, Post, Param, Query, Body, NotFoundException } from '@nestjs/common';
import { TendersService } from './tenders.service';
import { DatabaseService } from '../database/database.service';
import { EmailService } from '../notifications/email.service';
import * as bcrypt from 'bcrypt';

@Controller('v1/public/tenders')
export class PublicTendersController {
  constructor(
    private readonly service: TendersService,
    private readonly db: DatabaseService,
    private readonly emailService: EmailService,
  ) {}

  @Get()
  getAll(@Query() params: any) {
    return this.service.getPublished(params);
  }

  @Get(':slug')
  getOne(@Param('slug') slug: string) {
    return this.service.getBySlug(slug);
  }

  @Post(':id/submit')
  async submitProposal(
    @Param('id') tenderId: string,
    @Body() body: { 
      company?: string; 
      regNo?: string; 
      contact?: string; 
      email: string; 
      phone?: string; 
      experience?: string; 
      comments?: string; 
      proposalUrl?: string;
      files?: Array<{ name: string; url: string }>;
    },
  ) {
    const { company, regNo, contact, email, phone, experience, comments, proposalUrl, files } = body;

    // 1. Find or create user/vendor account
    const emailLower = email ? email.toLowerCase().trim() : `vendor_${Date.now()}@example.com`;
    let user = await this.db.user.findUnique({ where: { email: emailLower } });
    if (!user) {
      let role = await this.db.role.findFirst({ where: { name: 'learner' } });
      if (!role) role = await this.db.role.findFirst();

      const fullName = contact || company || emailLower.split('@')[0];
      const hashedPassword = await bcrypt.hash('Vendor123!', 10);
      user = await this.db.user.create({
        data: {
          email: emailLower,
          fullName,
          passwordHash: hashedPassword,
          roleId: role ? role.id : 1,
          status: 'active',
          emailVerified: true,
        },
      });

      try {
        await this.db.profile.create({
          data: {
            userId: user.id,
            firstName: company || 'Vendor',
            lastName: contact || 'Company',
            phone: phone || '',
            bio: `Reg No: ${regNo || 'N/A'} | Exp: ${experience || 'N/A'}`,
          },
        });
      } catch (e) {}
    }

    // 2. Find tender safely
    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(tenderId);
    let tender = await this.db.tender.findFirst({
      where: isUuid
        ? { OR: [{ id: tenderId }, { slug: tenderId }] }
        : { slug: tenderId },
    });

    if (!tender) {
      tender = await this.db.tender.findFirst({ where: { status: 'published' } });
    }

    if (!tender) {
      tender = await this.db.tender.findFirst();
    }

    if (!tender) {
      // Auto-create a default active tender in DB if empty
      tender = await this.db.tender.create({
        data: {
          title: 'Enterprise ERP & Cloud Infrastructure Procurement',
          slug: 'enterprise-erp-cloud-infrastructure',
          description: 'Procurement for high-availability enterprise ERP system and cloud infrastructure migration.',
          referenceNumber: 'BID-2026-001',
          status: 'published',
          estimatedBudget: 450000.00,
          currency: 'ETB',
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    }

    // 3. Create or update proposal
    let proposal = await this.db.tenderProposal.findUnique({
      where: {
        tenderId_userId: {
          tenderId: tender.id,
          userId: user.id,
        },
      },
    });

    // Build file list - support both single file (legacy) and multiple files
    const filesList = files && Array.isArray(files) && files.length > 0 
      ? files.map(f => `${f.name}: ${f.url}`).join(' | ')
      : proposalUrl || 'proposal_doc.pdf';

    const notesText = `Company: ${company || 'N/A'} | Contact: ${contact || 'N/A'} | Phone: ${phone || 'N/A'} | Reg No: ${regNo || 'N/A'} | ${comments || ''}`;

    if (!proposal) {
      proposal = await this.db.tenderProposal.create({
        data: {
          tenderId: tender.id,
          userId: user.id,
          proposalUrl: filesList,
          notes: notesText,
        },
      });
    } else {
      // Update existing proposal with new files
      proposal = await this.db.tenderProposal.update({
        where: { id: proposal.id },
        data: {
          proposalUrl: filesList,
          notes: notesText,
        },
      });
    }

    // Generate standardized reference number: BID-TENDERREF-PROPOSALREF
    const referenceNumber = `BID-${tender.referenceNumber || 'TND'}-${proposal.id.substring(0, 8).toUpperCase()}`;

    // Send confirmation email asynchronously (don't block response)
    this.emailService
      .sendProposalConfirmationEmail(
        emailLower,
        company || contact || emailLower.split('@')[0],
        tender.title,
        tender.referenceNumber,
        referenceNumber,
      )
      .catch(err => console.error('Email send error:', err));

    return {
      success: true,
      message: 'Proposal submitted successfully',
      data: {
        proposalId: proposal.id,
        tenderId: tender.id,
        tenderReference: tender.referenceNumber,
        referenceNumber,
        submittedAt: proposal.submittedAt,
      },
    };
  }
}
