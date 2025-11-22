// Esto evita que Cypress falle si la página web tiene errores de JavaScript
Cypress.on('uncaught:exception', (err, runnable) => {
  // devuelve false para evitar que Cypress falle la prueba
  return false;
});

describe('Suite de Pruebas Ecosistema QA OrangeHRM - Semana 2', () => {
  
  // Variables para datos aleatorios (evita errores de duplicados)
  const randomId = Math.floor(Math.random() * 10000);
  const username = `testuser_${randomId}`;
  const employeeLastName = `Lopez${randomId}`;

  // PRECONDICIÓN GENERAL: Login antes de cada test
  // Basado en credenciales sugeridas [cite: 250] y URL [cite: 704]
  beforeEach(() => {
    cy.visit('/auth/login');
  
    cy.get('#divLoginButton input').click();
    // Validación de entrada exitosa
    cy.url().should('include', '/dashboard');
  });

  // ---------------------------------------------------------
  // MÓDULO 1: ADMINISTRACIÓN DEL SISTEMA (Responsable: QA-1)
  // Referencia: Tabla 1 [cite: 660]
  // ---------------------------------------------------------
  context('Módulo 1 - Administración', () => {
    
    it('M1-01: Verificar la creación exitosa de un usuario [cite: 662]', () => {
      cy.contains('span', 'Admin').click();
      cy.contains('button', 'Add').click();

      // Seleccionar Rol (Dropdowns en OrangeHRM no son <select> estándar)
      cy.get('.oxd-select-text').first().click();
      cy.contains('ESS').click(); // [cite: 662]

      // Empleado (Typeahead - requiere escribir y esperar sugerencia)
      cy.get('input[placeholder="Type for hints..."]').type('a');
      cy.wait(2000); // Espera a que cargue la lista
      cy.get('.oxd-autocomplete-dropdown > :nth-child(1)').click();

      // Estado
      cy.contains('Status').parent().parent().find('.oxd-select-text').click();
      cy.contains('Enabled').click();

      // Datos de usuario
      cy.get('div:contains("Username") > input').last().type(username); // [cite: 662]
      cy.get('input[type="password"]').first().type('Password123!'); 
      cy.get('input[type="password"]').last().type('Password123!');

      cy.contains('button', 'Save').click();

      // Resultado Esperado: Mensaje de éxito o redirección
      cy.contains('Successfully Saved').should('be.visible');
    });

    it('M1-05: Verificar la eliminación de un usuario [cite: 665]', () => {
      cy.contains('span', 'Admin').click();
      
      // Buscar el usuario creado anteriormente
      cy.get('div:contains("Username") > input').last().type(username);
      cy.get('button[type="submit"]').click(); // Botón Search

      // Eliminar
      cy.wait(1000);
      cy.get('.oxd-table-cell-actions > :nth-child(1)').first().click(); // Icono borrar
      cy.contains('button', 'Yes, Delete').click(); // Confirmar en modal

      // Resultado Esperado: Mensaje de éxito
      cy.contains('Successfully Deleted').should('be.visible');
    });
  });

  // ---------------------------------------------------------
  // MÓDULO 2: GESTIÓN RRHH - PIM (Responsable: QA-2)
  // Referencia: Tabla 2 [cite: 667]
  // ---------------------------------------------------------
  context('Módulo 2 - Gestión de Recursos Humanos', () => {

    it('R2-01: Verificar la creación de un nuevo empleado [cite: 676]', () => {
      cy.contains('span', 'PIM').click();
      cy.contains('a', 'Add Employee').click();

      // Llenar formulario [cite: 676]
      cy.get('input[name="firstName"]').type('Carlos');
      cy.get('input[name="lastName"]').type(employeeLastName);
      
      // Guardar ID para referencia futura si es necesario
      cy.get('.oxd-grid-2 > .oxd-grid-item').find('input').invoke('val').as('empID');

      cy.contains('button', 'Save').click();

      // Resultado Esperado: Perfil creado visible
      cy.contains('Personal Details').should('be.visible');
      cy.contains(`${'Carlos'} ${employeeLastName}`).should('be.visible');
    });

    it('R2-02: Validar edición de información de empleado [cite: 676]', () => {
      // Precondición: Buscar empleado creado
      cy.contains('span', 'PIM').click();
      cy.get('div:contains("Employee Name") > input').first().type('Carlos');
      cy.contains('button', 'Search').click();
      cy.wait(1000);
      cy.get('.oxd-table-card').first().find('.bi-pencil-fill').click();

      // Editar campo (ej. Licencia de conducir o Nacionalidad)
      cy.contains('Nationality').parent().parent().find('.oxd-select-text').click();
      cy.contains('Salvadoran').click(); // Editando dato personal [cite: 676]

      cy.get('div:contains("Personal Details")').find('button:contains("Save")').first().click();

      // Resultado Esperado: Notificación de éxito
      cy.contains('Successfully Updated').should('be.visible');
    });
  });

  // ---------------------------------------------------------
  // MÓDULO 3: RECLUTAMIENTO (Responsable: QA-3)
  // Referencia: Tabla 3 [cite: 680]
  // ---------------------------------------------------------
  context('Módulo 3 - Reclutamiento y Selección', () => {
    
    it('M3-01: Validar la creación de una vacante [cite: 682]', () => {
      cy.contains('span', 'Recruitment').click();
      cy.contains('a', 'Vacancies').click(); // Ir a pestaña Vacantes
      cy.contains('button', 'Add').click();

      // Formulario de Vacante
      cy.get('div:contains("Vacancy Name") > input').last().type(`Junior QA Engineer ${randomId}`); // [cite: 682]
      
      // Seleccionar Job Title
      cy.contains('Job Title').parent().parent().find('.oxd-select-text').click();
      cy.get('.oxd-select-dropdown > :nth-child(2)').click(); // Selecciona la 2da opción disponible

      // Hiring Manager (Autocompletado)
      cy.get('input[placeholder="Type for hints..."]').type('a'); 
      cy.wait(2000);
      cy.get('.oxd-autocomplete-dropdown > :nth-child(1)').click();

      cy.contains('button', 'Save').click();

      // Resultado Esperado
      cy.contains('Edit Vacancy').should('be.visible'); // Confirma que entramos a modo edición tras guardar
    });
  });

  // ---------------------------------------------------------
  // MÓDULO 4: GESTIÓN DEL TIEMPO (Responsable: QA-3)
  // Referencia: Tabla 4 [cite: 683]
  // ---------------------------------------------------------
  context('Módulo 4 - Gestión del Tiempo', () => {
    
    it('M4-01: Validar Punch In / Punch Out [cite: 687]', () => {
      cy.contains('span', 'Time').click();
      cy.contains('span', 'Attendance').click();
      cy.contains('a', 'Punch In/Out').click();

      // Lógica: El usuario puede estar ya en "Punch In" o en "Punch Out".
      // Verificamos qué botón está visible para no fallar el test.
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("In")').length > 0) {
            // Si dice "In", hacemos Punch In
            cy.contains('button', 'In').click();
            cy.contains('Successfully Saved').should('be.visible');
        } else {
            // Si ya hizo Punch In, hacemos Punch Out
            cy.contains('button', 'Out').click();
            cy.contains('Successfully Saved').should('be.visible');
        }
      });
    });
  });

  // ---------------------------------------------------------
  // MÓDULO 5: DASHBOARDS Y REPORTES (Responsable: QA-4)
  // Referencia: Tabla 5 [cite: 688] y Sección 4.4.5 [cite: 571]
  // ---------------------------------------------------------
  context('Módulo 5 - Dashboards y Reportes', () => {
    
    it('QA4: Validar carga correcta de Widgets en Dashboard [cite: 604]', () => {
      cy.contains('span', 'Dashboard').click();
      
      // Verificar Widgets críticos mencionados en el plan
      cy.contains('Time at Work').should('be.visible');
      cy.contains('My Actions').should('be.visible');
      cy.contains('Quick Launch').should('be.visible'); // [cite: 260]
    });

    it('QA4: Validar generación de un reporte de empleados [cite: 623]', () => {
        cy.contains('span', 'PIM').click();
        cy.contains('a', 'Reports').click();
        
        // Buscar un reporte existente estándar
        cy.get('input[placeholder="Type for hints..."]').type('PIM Sample Report');
        cy.wait(2000);
        cy.get('.oxd-autocomplete-dropdown > :nth-child(1)').click();
        cy.contains('button', 'Search').click();

        // Intentar generar el reporte (Icono de documento/reporte)
        cy.get('.bi-file-text-fill').first().click(); 

        // Resultado esperado: La tabla de reporte carga datos
        cy.get('.oxd-report-table-header').should('be.visible');
    });
  });

});