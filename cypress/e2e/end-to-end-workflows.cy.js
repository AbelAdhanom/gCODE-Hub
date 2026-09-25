describe('End-to-End Workflow Tests', () => {
  
  describe('Public Site - Full User Journey', () => {
    
    it('User can browse internships with search and filters', () => {
      // Navigate to internships
      cy.visit('/');
      cy.get('a').contains('Internships', { matchCase: false }).click();
      
      // Verify page loaded
      cy.url().should('include', '/internships');
      cy.contains('Internships').should('be.visible');
      
      // Search for internship
      cy.get('input[placeholder*="Search"]').first().type('Software');
      cy.wait(500);
      
      // Verify search results displayed with count
      cy.get('span').contains(/Showing \d+ of \d+/).should('be.visible');
      
      // Apply department filter
      cy.get('select').first().select(1);
      cy.wait(500);
      
      // Verify filtered results
      cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
    });

    it('User can browse events with search and category filter', () => {
      cy.visit('/events');
      cy.contains('Events').should('be.visible');
      
      // Search for events
      cy.get('input[placeholder*="Search"]').type('Workshop');
      cy.wait(500);
      
      // Apply category filter if available
      cy.get('select').then(($select) => {
        if ($select.length > 0) {
          cy.get('select').select(1);
          cy.wait(500);
        }
      });
      
      // Verify results
      cy.get('span').contains(/Showing \d+ of \d+/).should('be.visible');
    });

    it('User can browse courses with advanced filters', () => {
      cy.visit('/courses');
      cy.contains('Professional Course Catalog').should('be.visible');
      
      // Search
      cy.get('input[placeholder*="Search"]').type('JavaScript');
      cy.wait(500);
      
      // Filter by level
      cy.get('select').first().select(0); // Beginner
      cy.wait(500);
      
      // Verify results
      cy.get('span').contains(/Showing \d+ of \d+/).should('be.visible');
      
      // Clear filters
      cy.contains('Clear').click({ force: true });
      cy.wait(500);
      
      // Verify reset
      cy.get('input[placeholder*="Search"]').should('have.value', '');
    });

    it('User can browse tenders with sidebar filters', () => {
      cy.visit('/tenders');
      cy.contains('Tenders & Procurement Hub').should('be.visible');
      
      // Verify filter sidebar exists
      cy.contains('Filter Opportunities').should('be.visible');
      
      // Search tenders
      cy.get('input[placeholder*="Search"]').type('Technology');
      cy.wait(500);
      
      // Apply category filter
      cy.get('button').contains('Technology').click({ force: true });
      cy.wait(500);
      
      // Verify results updated
      cy.get('span').contains(/Showing \d+ of \d+/).should('be.visible');
    });

    it('User can apply multiple filters on same page', () => {
      cy.visit('/courses');
      
      // Apply level filter
      cy.get('select').eq(0).select(1);
      cy.wait(300);
      
      // Apply category filter
      cy.get('select').eq(1).select(1);
      cy.wait(300);
      
      // Search
      cy.get('input[placeholder*="Search"]').type('Python');
      cy.wait(500);
      
      // Verify all filters applied
      cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
      cy.get('input[placeholder*="Search"]').should('have.value', 'Python');
    });

    it('User can clear all filters and see full list', () => {
      cy.visit('/events');
      
      // Apply filters
      cy.get('input[placeholder*="Search"]').type('Tech');
      cy.get('select').select(1);
      cy.wait(500);
      
      // Clear all filters
      cy.contains('Clear filters', { matchCase: false }).click({ force: true });
      cy.wait(500);
      
      // Verify filters cleared
      cy.get('input[placeholder*="Search"]').should('have.value', '');
    });
  });

  describe('Admin Site - Management Workflow', () => {
    
    it('Admin can navigate through paginated vacancies', () => {
      const adminUrl = 'http://localhost:5174';
      cy.visit(`${adminUrl}/admin/vacancies`);
      
      // Verify pagination exists
      cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
      cy.contains('Previous').should('be.disabled');
      
      // Go to next page
      cy.contains('Next').click();
      cy.wait(500);
      
      // Verify page changed
      cy.get('tbody tr', { timeout: 5000 }).should('exist');
      cy.contains('Previous').should('not.be.disabled');
      
      // Go back
      cy.contains('Previous').click();
      cy.wait(500);
    });

    it('Admin can filter and paginate products', () => {
      const adminUrl = 'http://localhost:5174';
      cy.visit(`${adminUrl}/admin/products`);
      
      // Verify table displayed
      cy.get('table', { timeout: 5000 }).should('be.visible');
      
      // Count initial rows
      cy.get('tbody tr').then(($rows) => {
        const initialCount = $rows.length;
        expect(initialCount).to.be.lessThan(4); // 3 per page
      });
      
      // Apply filter
      cy.get('select').first().select(1);
      cy.wait(500);
      
      // Verify filtered results
      cy.get('tbody tr', { timeout: 5000 }).should('exist');
      
      // Navigate pagination
      cy.get('[class*="pagination"]').should('exist');
    });

    it('Admin can filter internships by status and department', () => {
      const adminUrl = 'http://localhost:5174';
      cy.visit(`${adminUrl}/admin/internships`);
      
      // Verify filters exist
      cy.get('select').should('have.length.greaterThan', 0);
      
      // Apply first filter
      cy.get('select').eq(0).select(1);
      cy.wait(500);
      
      // Apply second filter if exists
      cy.get('select').then(($selects) => {
        if ($selects.length > 1) {
          cy.get('select').eq(1).select(1);
          cy.wait(500);
        }
      });
      
      // Verify results
      cy.get('tbody tr', { timeout: 5000 }).should('exist');
    });

    it('Admin can navigate through all management pages with pagination', () => {
      const adminUrl = 'http://localhost:5174';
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
        
        // Verify pagination
        cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
        
        // Verify table
        cy.get('table', { timeout: 5000 }).should('exist');
        
        // Verify rows (should be 3 or less per page)
        cy.get('tbody tr').should('have.length.lessThan', 4);
        
        // Verify filters
        cy.get('select').should('have.length.greaterThan', 0);
      });
    });

    it('Admin can use filters and navigate pages in sequence', () => {
      const adminUrl = 'http://localhost:5174';
      cy.visit(`${adminUrl}/admin/events`);
      
      // Apply filter
      cy.get('select').first().select(1);
      cy.wait(500);
      
      // Navigate to page 2
      cy.get('button').contains('2').then(($btn) => {
        if ($btn.length > 0) {
          cy.wrap($btn).click();
          cy.wait(500);
          
          // Verify still filtered
          cy.get('tbody tr', { timeout: 5000 }).should('exist');
        }
      });
      
      // Change filter
      cy.get('select').first().select(2);
      cy.wait(500);
      
      // Should reset to page 1
      cy.get('[class*="pagination"]').should('exist');
    });
  });

  describe('Cross-Site Navigation', () => {
    
    it('User can navigate from home to all public pages', () => {
      const pages = [
        { name: 'Internships', path: '/internships' },
        { name: 'Events', path: '/events' },
        { name: 'News', path: '/news' },
        { name: 'Courses', path: '/courses' },
        { name: 'Services', path: '/services' },
        { name: 'Tenders', path: '/tenders' },
        { name: 'Products', path: '/products' },
      ];
      
      cy.visit('/');
      
      pages.forEach((page) => {
        cy.visit(page.path);
        cy.url().should('include', page.path);
        cy.contains(page.name, { matchCase: false }).should('exist');
      });
    });

    it('Search and filter functionality works across all public pages', () => {
      const pages = [
        '/internships',
        '/events',
        '/news',
        '/courses'
      ];
      
      pages.forEach((page) => {
        cy.visit(page);
        
        // All pages should have search
        cy.get('input[placeholder*="Search"]').should('be.visible');
        
        // All pages should have filters
        cy.get('select').should('have.length.greaterThan', 0);
        
        // Search should work
        cy.get('input[placeholder*="Search"]').type('test');
        cy.wait(300);
        cy.get('input[placeholder*="Search"]').clear();
      });
    });
  });

  describe('Performance & Loading', () => {
    
    it('Pages should load within acceptable time', () => {
      const pages = ['/internships', '/events', '/courses', '/tenders'];
      
      pages.forEach((page) => {
        cy.visit(page, { timeout: 10000 });
        cy.get('body', { timeout: 5000 }).should('be.visible');
      });
    });

    it('Pagination should load quickly', () => {
      cy.visit('http://localhost:5174/admin/vacancies', { timeout: 10000 });
      cy.get('[class*="pagination"]', { timeout: 5000 }).should('be.visible');
      
      cy.contains('Next').click();
      cy.get('tbody tr', { timeout: 5000 }).should('exist');
    });

    it('Filters should respond immediately to user input', () => {
      cy.visit('/courses');
      
      cy.get('input[placeholder*="Search"]').type('Test');
      cy.wait(300);
      
      // Results should update
      cy.get('span').contains(/Showing \d+ of \d+/).should('be.visible');
    });
  });
});
