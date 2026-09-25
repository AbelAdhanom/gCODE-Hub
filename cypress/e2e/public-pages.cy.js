describe('Public Pages - Search & Filters E2E Tests', () => {
  
  describe('InternshipsPage', () => {
    beforeEach(() => {
      cy.visit('/internships');
      cy.get('[class*="s3-page"]', { timeout: 5000 }).should('be.visible');
    });

    it('should display internships list with filters', () => {
      cy.contains('Internships').should('be.visible');
      cy.get('[style*="backgroundColor"]').contains('All Departments').should('be.visible');
      cy.get('[style*="backgroundColor"]').contains('All Durations').should('be.visible');
    });

    it('should search internships by title', () => {
      cy.get('input[placeholder*="Search"]').first().type('Software');
      cy.get('[class*="s3-grid"]').should('exist');
      cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
    });

    it('should filter by department', () => {
      cy.get('select').first().select('Technology');
      cy.wait(500);
      cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
    });

    it('should display item count', () => {
      cy.get('span').contains(/Showing \d+ of \d+/).should('be.visible');
    });
  });

  describe('ConsultationsPage', () => {
    beforeEach(() => {
      cy.visit('/services?cat=consultations');
    });

    it('should display consultations with search', () => {
      cy.contains('Consultations').should('exist');
      cy.get('input[placeholder*="Search"]').should('be.visible');
    });

    it('should search consultations', () => {
      cy.get('input[placeholder*="Search"]').type('Business');
      cy.wait(500);
      cy.get('[class*="grid"]').should('exist');
    });

    it('should filter by category', () => {
      cy.get('select').should('be.visible');
      cy.get('select').select('Business');
      cy.wait(500);
    });
  });

  describe('EventsPage', () => {
    beforeEach(() => {
      cy.visit('/events');
    });

    it('should display events with filters', () => {
      cy.contains('Events').should('be.visible');
      cy.get('input[placeholder*="Search"]').should('be.visible');
    });

    it('should search events by title or location', () => {
      cy.get('input[placeholder*="Search"]').type('Addis');
      cy.wait(500);
      cy.get('span').contains(/Showing \d+ of \d+/).should('be.visible');
    });

    it('should filter events by category', () => {
      cy.get('select').last().should('be.visible');
      cy.get('select').last().then(($select) => {
        if ($select.find('option').length > 1) {
          cy.get('select').last().select(1);
          cy.wait(500);
        }
      });
    });

    it('should display event count', () => {
      cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
    });
  });

  describe('NewsPage', () => {
    beforeEach(() => {
      cy.visit('/news');
    });

    it('should display news articles with search', () => {
      cy.contains('News').should('be.visible');
      cy.get('input[placeholder*="Search"]').should('exist');
    });

    it('should search articles', () => {
      cy.get('input[placeholder*="Search"]').type('Technology');
      cy.wait(500);
      cy.get('span').contains(/Showing \d+ of \d+/).should('be.visible');
    });

    it('should filter news by category', () => {
      cy.get('select').should('exist');
      cy.get('select').then(($select) => {
        if ($select.find('option').length > 1) {
          cy.get('select').select(1);
          cy.wait(500);
        }
      });
    });
  });

  describe('CoursesPage', () => {
    beforeEach(() => {
      cy.visit('/courses');
    });

    it('should display courses with advanced filters', () => {
      cy.contains('Professional Course Catalog').should('exist');
      cy.get('input[placeholder*="Search"]').should('be.visible');
      cy.get('select').should('have.length.greaterThan', 1);
    });

    it('should search courses', () => {
      cy.get('input[placeholder*="Search"]').type('JavaScript');
      cy.wait(500);
      cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
    });

    it('should filter by level', () => {
      cy.get('select').first().select('Beginner');
      cy.wait(500);
      cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
    });

    it('should filter by price tier', () => {
      cy.get('select').last().then(($select) => {
        if ($select.find('option').length > 1) {
          cy.get('select').last().select(1);
          cy.wait(500);
        }
      });
    });
  });

  describe('ServicesPage', () => {
    beforeEach(() => {
      cy.visit('/services');
    });

    it('should display services with search and category filter', () => {
      cy.contains('Services & Solutions').should('be.visible');
      cy.get('input[placeholder*="Search"]').should('exist');
      cy.get('select').should('exist');
    });

    it('should search services', () => {
      cy.get('input[placeholder*="Search"]').type('Training');
      cy.wait(500);
      cy.get('span').contains(/service/).should('exist');
    });

    it('should filter services by category', () => {
      cy.get('select').select('training');
      cy.wait(500);
    });
  });

  describe('TendersPage', () => {
    beforeEach(() => {
      cy.visit('/tenders');
    });

    it('should display tenders with advanced filters', () => {
      cy.contains('Tenders & Procurement Hub').should('be.visible');
      cy.get('input[placeholder*="Search"]').should('exist');
    });

    it('should search tenders', () => {
      cy.get('input[placeholder*="Search"]').type('Software');
      cy.wait(500);
      cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
    });

    it('should have filter sidebar', () => {
      cy.contains('Filter Opportunities').should('exist');
      cy.contains('Category').should('exist');
      cy.contains('Deadline Urgency').should('exist');
    });
  });

  describe('ProductsPage', () => {
    beforeEach(() => {
      cy.visit('/products');
    });

    it('should display products with search and filter', () => {
      cy.contains('Development & Custom Solutions').should('be.visible');
      cy.get('input[placeholder*="Search"]').should('be.visible');
    });

    it('should search products', () => {
      cy.get('input[placeholder*="Search"]').type('Development');
      cy.wait(500);
      cy.get('span').contains(/product/).should('exist');
    });

    it('should have category filter dropdown', () => {
      cy.get('select').should('be.visible');
    });

    it('should show hover animations on cards', () => {
      cy.get('[class*="card"]').first().then(($card) => {
        cy.wrap($card).trigger('mouseenter');
        cy.wrap($card).should('have.css', 'transform');
      });
    });
  });
});
