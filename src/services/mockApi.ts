import { ValidationError } from '@/types/workflow';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  async getAutomations() {
    await delay(300);
    return [
      { id: 'send_email', label: 'Send Email', category: 'Communication', description: 'Send templated email', params: [], outputs: ['messageId'] },
      { id: 'send_slack', label: 'Send Slack Message', category: 'Communication', description: 'Post to Slack', params: [], outputs: ['messageId'] },
      { id: 'create_jira', label: 'Create Jira Ticket', category: 'Integration', description: 'Create Jira issue', params: [], outputs: ['ticketId'] },
    ];
  },
  async getUsers() {
    await delay(250);
    return [
      { id: 'u1', name: 'Sarah Chen', email: 'sarah@company.com', role: 'HR Manager', department: 'HR' },
      { id: 'u2', name: 'Michael Rodriguez', email: 'michael@company.com', role: 'Engineering Manager', department: 'Engineering' },
    ];
  },
  async validateWorkflow(): Promise<{ valid: boolean; errors: ValidationError[] }> {
    await delay(400);
    return { valid: true, errors: [] };
  },
};

export default api;
