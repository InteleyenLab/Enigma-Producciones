// Tipo compartido de la fila de cotización tal como viene de la BD.
export interface QuoteRow {
  id: string;
  number: number;
  clientName: string;
  clientPhone: string | null;
  eventType: string | null;
  eventDate: string;
  venue: string;
  serviceName: string;
  items: string; // JSON
  extras: string; // JSON
  terms: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}
