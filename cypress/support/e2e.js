// Cypress E2E support file
// This is loaded before each test file

// Custom commands
Cypress.Commands.add('login', (email, password) => {
  cy.visit('/');
  cy.contains('Log in').click();
  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').type(password);
  cy.contains('button', 'Log in').click();
  cy.url().should('not.include', '/login');
});

Cypress.Commands.add('adminLogin', (email, password) => {
  cy.visit('http://localhost:5174');
  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').type(password);
  cy.contains('button', 'Sign in').click();
  cy.url().should('include', '/dashboard');
});

Cypress.Commands.add('waitForApi', () => {
  cy.intercept('GET', '/api/**').as('apiCall');
  cy.wait('@apiCall', { timeout: 5000 });
});

// Ignore uncaught exceptions
Cypress.on('uncaught:exception', (err, runnable) => {
  return false;
});
