// Tipo compartido de la fila de cotización tal como viene de la BD.
export interface QuoteRow {
  id: string;
  number: number;
  clientCode: string;
  clientName: string;
  clientPhone: string | null;
  clientEmail: string | null;
  eventType: string | null;
  eventDate: string;
  venue: string;
  issueDate: string;
  dueDate: string | null;
  items: string; // JSON
  extras: string; // JSON
  terms: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}
