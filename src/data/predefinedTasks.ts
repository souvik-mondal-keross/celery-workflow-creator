import { PredefinedTask } from '../types/workflow';

export const predefinedTasks: PredefinedTask[] = [
  // Data Processing Tasks
  {
    id: 'process_csv',
    name: 'Process CSV',
    description: 'Read and process CSV files',
    category: 'data',
    icon: '📊',
    params: { file_path: 'str', columns: 'list' }
  },
  {
    id: 'transform_data',
    name: 'Transform Data',
    description: 'Apply data transformations',
    category: 'data',
    icon: '🔄',
    params: { transformation_type: 'str' }
  },
  {
    id: 'aggregate_data',
    name: 'Aggregate Data',
    description: 'Perform data aggregation',
    category: 'data',
    icon: '📈',
    params: { group_by: 'str', agg_func: 'str' }
  },
  
  // File Operations
  {
    id: 'read_file',
    name: 'Read File',
    description: 'Read file contents',
    category: 'file',
    icon: '📖',
    params: { file_path: 'str', encoding: 'str' }
  },
  {
    id: 'write_file',
    name: 'Write File',
    description: 'Write data to file',
    category: 'file',
    icon: '💾',
    params: { file_path: 'str', data: 'any' }
  },
  {
    id: 'compress_file',
    name: 'Compress File',
    description: 'Compress files or directories',
    category: 'file',
    icon: '🗜️',
    params: { source_path: 'str', compression_type: 'str' }
  },
  
  // API Operations
  {
    id: 'fetch_api_data',
    name: 'Fetch API Data',
    description: 'Make HTTP API requests',
    category: 'api',
    icon: '🌐',
    params: { url: 'str', method: 'str', headers: 'dict' }
  },
  {
    id: 'send_webhook',
    name: 'Send Webhook',
    description: 'Send webhook notifications',
    category: 'api',
    icon: '📡',
    params: { webhook_url: 'str', payload: 'dict' }
  },
  {
    id: 'validate_response',
    name: 'Validate Response',
    description: 'Validate API response data',
    category: 'api',
    icon: '✅',
    params: { schema: 'dict', strict: 'bool' }
  },
  
  // Database Operations
  {
    id: 'query_database',
    name: 'Query Database',
    description: 'Execute database queries',
    category: 'database',
    icon: '🗄️',
    params: { query: 'str', connection: 'str' }
  },
  {
    id: 'insert_records',
    name: 'Insert Records',
    description: 'Insert data into database',
    category: 'database',
    icon: '📝',
    params: { table: 'str', data: 'list' }
  },
  {
    id: 'backup_database',
    name: 'Backup Database',
    description: 'Create database backup',
    category: 'database',
    icon: '💼',
    params: { database_name: 'str', backup_path: 'str' }
  },
  
  // Machine Learning
  {
    id: 'train_model',
    name: 'Train Model',
    description: 'Train ML model',
    category: 'ml',
    icon: '🤖',
    params: { model_type: 'str', training_data: 'str' }
  },
  {
    id: 'predict_batch',
    name: 'Batch Prediction',
    description: 'Run batch predictions',
    category: 'ml',
    icon: '🔮',
    params: { model_path: 'str', input_data: 'str' }
  },
  {
    id: 'evaluate_model',
    name: 'Evaluate Model',
    description: 'Evaluate model performance',
    category: 'ml',
    icon: '📊',
    params: { model_path: 'str', test_data: 'str' }
  }
];