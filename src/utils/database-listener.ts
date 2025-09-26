import Database from 'better-sqlite3';

interface DBChangeEvent {
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  database: string;
  table: string;
  rowid: number;
  timestamp: string;
}

class DatabaseEventListener {
  private db: Database.Database | null = null;

  constructor() {
    this.setupEventListener = this.setupEventListener.bind(this);
    this.handleDBChange = this.handleDBChange.bind(this);
  }

  setupEventListener() {
    try {
      // Get the database connection from Strapi
      const connection = strapi.db.connection;
      
      if (connection && connection.client && connection.client.config.connection.filename) {
        const dbPath = connection.client.config.connection.filename;
        
        // Create a separate connection for listening to changes
        this.db = new Database(dbPath, { 
          readonly: false,
          fileMustExist: true 
        });

        // Register update hook for INSERT, UPDATE, DELETE operations
        // Note: better-sqlite3 doesn't have built-in hooks like native SQLite C API
        // So we'll use a different approach - periodic polling or trigger-based
        
        this.setupTriggers();
        strapi.log.info('Database event listener initialized successfully');
        
      } else {
        strapi.log.warn('Database connection not found or not SQLite - DB event listener disabled');
      }
    } catch (error) {
      strapi.log.error('Failed to setup database event listener:', error);
    }
  }

  private setupTriggers() {
    if (!this.db) return;

    try {
      // Create a changes log table if it doesn't exist
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS db_change_log (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          operation TEXT NOT NULL,
          table_name TEXT NOT NULL,
          row_id INTEGER,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          processed BOOLEAN DEFAULT FALSE
        )
      `);

      // Get all user tables (excluding system tables)
      const tables = this.db.prepare(`
        SELECT name FROM sqlite_master 
        WHERE type='table' 
        AND name NOT LIKE 'sqlite_%' 
        AND name != 'db_change_log'
      `).all();

      // Create triggers for each table
      tables.forEach((table: any) => {
        const tableName = table.name;
        
        // INSERT trigger
        this.db!.exec(`
          CREATE TRIGGER IF NOT EXISTS ${tableName}_insert_log
          AFTER INSERT ON ${tableName}
          BEGIN
            INSERT INTO db_change_log (operation, table_name, row_id)
            VALUES ('INSERT', '${tableName}', NEW.id);
          END;
        `);

        // UPDATE trigger
        this.db!.exec(`
          CREATE TRIGGER IF NOT EXISTS ${tableName}_update_log
          AFTER UPDATE ON ${tableName}
          BEGIN
            INSERT INTO db_change_log (operation, table_name, row_id)
            VALUES ('UPDATE', '${tableName}', NEW.id);
          END;
        `);

        // DELETE trigger
        this.db!.exec(`
          CREATE TRIGGER IF NOT EXISTS ${tableName}_delete_log
          AFTER DELETE ON ${tableName}
          BEGIN
            INSERT INTO db_change_log (operation, table_name, row_id)
            VALUES ('DELETE', '${tableName}', OLD.id);
          END;
        `);
      });

      strapi.log.info(`Database triggers created for ${tables.length} tables`);
      
      // Start polling for changes
      this.startChangePolling();
      
    } catch (error) {
      strapi.log.error('Failed to setup database triggers:', error);
    }
  }

  private startChangePolling() {
    if (!this.db) return;

    const pollInterval = 1000; // Poll every 1 second
    
    const pollForChanges = () => {
      try {
        const changes = this.db!.prepare(`
          SELECT * FROM db_change_log 
          WHERE processed = FALSE 
          ORDER BY timestamp ASC 
          LIMIT 100
        `).all();

        if (changes.length > 0) {
          changes.forEach((change: any) => {
            this.handleDBChange({
              operation: change.operation as 'INSERT' | 'UPDATE' | 'DELETE',
              database: 'main',
              table: change.table_name,
              rowid: change.row_id,
              timestamp: change.timestamp
            });

            // Mark as processed
            this.db!.prepare(`
              UPDATE db_change_log 
              SET processed = TRUE 
              WHERE id = ?
            `).run(change.id);
          });
        }
      } catch (error) {
        strapi.log.error('Error polling for database changes:', error);
      }
    };

    // Poll for changes
    setInterval(pollForChanges, pollInterval);
    strapi.log.info(`Database change polling started (interval: ${pollInterval}ms)`);
  }

  private handleDBChange(event: DBChangeEvent) {
    strapi.log.info('DB Change detected:', {
      operation: event.operation,
      table: event.table,
      rowid: event.rowid,
      timestamp: event.timestamp
    });

    // Emit Socket.IO event for database changes
    if ((strapi as any).io) {
      (strapi as any).io.emit('db-change', {
        type: 'database_change',
        operation: event.operation.toLowerCase(),
        table: event.table,
        rowid: event.rowid,
        timestamp: event.timestamp || new Date().toISOString()
      });
      
      strapi.log.info(`Database change event emitted via Socket.IO: ${event.operation} on ${event.table}`);
    }

    // You can add additional handlers here
    this.processTableChange(event);
  }

  private processTableChange(event: DBChangeEvent) {
    // Add custom logic based on table changes
    switch (event.table) {
      case 'emergency_statuses':
        strapi.log.info('Emergency status table changed - triggering notifications');
        break;
      case 'procedures':
        strapi.log.info('Procedures table changed - might need to update cache');
        break;
      case 'contacts':
        strapi.log.info('Contacts table changed - updating contact lists');
        break;
      default:
        // Handle other tables
        break;
    }
  }

  cleanup() {
    if (this.db) {
      this.db.close();
      this.db = null;
      strapi.log.info('Database event listener cleaned up');
    }
  }
}

export default DatabaseEventListener;