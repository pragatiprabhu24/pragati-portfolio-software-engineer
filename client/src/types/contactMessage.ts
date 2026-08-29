export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
