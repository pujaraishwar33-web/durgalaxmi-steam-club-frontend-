import type { ContactPayload, ContactResponse } from '../types/api';
import { apiRequest } from './api';

export async function submitContact(payload: ContactPayload): Promise<ContactResponse> {
  return apiRequest<ContactResponse>('/api/contact/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
