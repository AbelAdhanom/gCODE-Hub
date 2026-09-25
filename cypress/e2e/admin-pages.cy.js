describe('Admin Pages - Pagination & Filters E2E Tests', () => {
  
  const adminUrl = 'http://localhost:5174';

  describe('Admin Management Pages - Pagination', () => {
    
    it('AdminVacancyListPage should display pagination', () => {
      cy.visit(`${adminUrl}/admin/vacancies`);
      cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
      cy.contains('Previous').should('exist');
      cy.contains('Next').should('exist');
    });

    it('AdminProductListPage should display pagination with 3 items per page', () => {
      cy.visit(`${adminUrl}/admin/products`);
      cy.get('[class*="table"]', { timeout: 5000 }).should('be.visible');
      cy.get('tbody tr').should('have.length.lessThan', 4); // 3 items per page max
      cy.contains('Previous').should('exist');
      cy.contains('Next').should('exist');
    });

    it('AdminTenderListPage should display pagination', () => {
      cy.visit(`${adminUrl}/admin/tenders`);
      cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
      cy.contains('Previous').should('exist');
      cy.contains('Next').should('exist');
    });

    it('InternshipManagementPage should display pagination', () => {
      cy.visit(`${adminUrl}/admin/internships`);
      cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
      cy.contains('Previous').should('exist');
      cy.contains('Next').should('exist');
    });

    it('EventManagementPage should display pagination', () => {
      cy.visit(`${adminUrl}/admin/events`);
      cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
      cy.contains('Previous').should('exist');
      cy.contains('Next').should('exist');
    });

    it('NewsManagementPage should display pagination', () => {
      cy.visit(`${adminUrl}/admin/news`);
      cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
      cy.contains('Previous').should('exist');
      cy.contains('Next').should('exist');
    });
  });

  describe('Admin Pages - Modern Filter Container', () => {
    
    it('should display modern filter container styling', () => {
      cy.visit(`${adminUrl}/admin/vacancies`);
      
      // Check for filter container
      cy.get('[style*="backgroundColor"]').should('exist');
      
      // Should have search input
      cy.get('input[type="text"]').should('exist');
      
      // Should have select dropdowns
      cy.get('select').should('have.length.greaterThan', 0);
    });

    it('should have properly sized dropdowns (minWidth: 200px)', () => {
      cy.visit(`${adminUrl}/admin/vacancies`);
      cy.get('select').first().should('have.css', 'min-width', '200px');
    });

    it('should have properly sized search bar (maxWidth: 280px)', () => {
      cy.visit(`${adminUrl}/admin/products`);
      cy.get('input[type="text"]').first().should('have.css', 'max-width', '280px');
    });
  });

  describe('Admin Pages - Pagination Navigation', () => {
    
    it('should navigate between pages using Next button', () => {
      cy.visit(`${adminUrl}/admin/vacancies`);
      cy.get('[class*="pagination"]').should('be.visible');
      
      cy.contains('Next').click();
      cy.wait(500);
      cy.get('[class*="pagination"]').should('exist');
    });

    it('should navigate to specific page using numbered buttons', () => {
      cy.visit(`${adminUrl}/admin/products`);
      cy.get('[class*="pagination"]').should('be.visible');
      
      // Click page 2 if it exists
      cy.get('button').contains('2').then(($btn) => {
        if ($btn.length > 0) {
          cy.wrap($btn).click();
          cy.wait(500);
        }
      });
    });

    it('should display current page indicator', () => {
      cy.visit(`${adminUrl}/admin/events`);
      cy.get('[class*="current"]', { timeout: 5000 }).should('exist');
    });
  });

  describe('Admin Pages - Filter Functionality', () => {
    
    it('InternshipManagementPage should have Status filter', () => {
      cy.visit(`${adminUrl}/admin/internships`);
      cy.get('select').should('be.visible');
      
      // Look for status-related filter
      cy.get('select').then(($selects) => {
        const hasStatusFilter = Array.from($selects)
          .some(select => select.textContent.includes('Status') || 
                         select.textContent.includes('Published'));
        expect(hasStatusFilter).to.be.true;
      });
    });

    it('InternshipManagementPage should have Department filter', () => {
      cy.visit(`${adminUrl}/admin/internships`);
      cy.get('select').should('have.length.greaterThan', 0);
      
      // Check that filters exist
      cy.get('select').first().should('be.visible');
    });

    it('should filter items when selecting from dropdown', () => {
      cy.visit(`${adminUrl}/admin/events`);
      
      cy.get('select').first().then(($select) => {
        if ($select.find('option').length > 1) {
          cy.wrap($select).select(1);
          cy.wait(500);
          cy.get('tbody tr', { timeout: 5000 }).should('exist');
        }
      });
    });

    it('should reset filters on page reload', () => {
      cy.visit(`${adminUrl}/admin/news`);
      
      cy.get('select').first().select(1);
      cy.wait(500);
      cy.reload();
      
      cy.get('select').first().should('have.value', 'all');
    });
  });

  describe('Admin Pages - Table Display', () => {
    
    it('should display table with correct number of rows per page', () => {
      cy.visit(`${adminUrl}/admin/vacancies`);
      
      cy.get('tbody tr', { timeout: 5000 }).then(($rows) => {
        // Should have 3 rows (or less if fewer items exist)
        expect($rows.length).to.be.lessThan(4);
      });
    });

    it('should display table headers', () => {
      cy.visit(`${adminUrl}/admin/products`);
      
      cy.get('thead', { timeout: 5000 }).should('be.visible');
      cy.get('th').should('have.length.greaterThan', 0);
    });

    it('should display pagination below table', () => {
      cy.visit(`${adminUrl}/admin/tenders`);
      
      cy.get('tbody', { timeout: 5000 }).should('be.visible');
      cy.get('[class*="pagination"]').should('be.visible');
    });
  });

  describe('Admin Pages - Responsive Design', () => {
    
    it('should display properly on desktop viewport', () => {
      cy.viewport(1280, 720);
      cy.visit(`${adminUrl}/admin/vacancies`);
      
      cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
      cy.get('select').should('be.visible');
    });

    it('should display filter container with proper spacing', () => {
      cy.visit(`${adminUrl}/admin/products`);
      
      // Filter section should have bottom margin
      cy.get('[style*="marginBottom"]').should('exist');
    });

    it('should have consistent styling across pages', () => {
      const pages = [
        '/admin/vacancies',
        '/admin/products',
        '/admin/tenders',
        '/admin/internships',
        '/admin/events',
        '/admin/news'
      ];
      
      pages.forEach((page) => {
        cy.visit(`${adminUrl}${page}`);
        cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
        cy.get('select').should('have.length.greaterThan', 0);
      });
    });
  });

  describe('Admin Pages - Filter Styling', () => {
    
    it('should display modern filter container background color', () => {
      cy.visit(`${adminUrl}/admin/vacancies`);
      
      // Check for #f8fafc background color
      cy.get('[style*="backgroundColor: rgb(248, 250, 252)"]').should('exist');
    });

    it('should have rounded corners on filter container', () => {
      cy.visit(`${adminUrl}/admin/products`);
      
      // Check for border-radius
      cy.get('[style*="borderRadius"]').should('exist');
    });

    it('should have proper padding on filter container', () => {
      cy.visit(`${adminUrl}/admin/events`);
      
      // Check for padding
      cy.get('[style*="padding"]').should('exist');
    });
  });
});
