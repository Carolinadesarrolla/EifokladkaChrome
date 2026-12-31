import { AppLanguage } from '../types/app';

export interface MilestoneDef {
  add: { years?: number; months?: number; days?: number; hours?: number };
  labels: Record<AppLanguage, string>;
}

/**
 * Exact 29 milestones from the original euforia widget specification,
 * localized cleanly in all 6 supported languages.
 */
export const EUFORIA_MILESTONES: MilestoneDef[] = [
  { add: { hours: 1 }, labels: { ru: '1 час', es: '1 hora', en: '1 hour', pl: '1 godzina', de: '1 Stunde', pt: '1 hora' } },
  { add: { hours: 5 }, labels: { ru: '5 часов', es: '5 horas', en: '5 hours', pl: '5 godzin', de: '5 Stunden', pt: '5 horas' } },
  { add: { hours: 12 }, labels: { ru: '12 часов', es: '12 horas', en: '12 hours', pl: '12 godzin', de: '12 Stunden', pt: '12 horas' } },
  { add: { days: 1 }, labels: { ru: '1 день', es: '1 día', en: '1 day', pl: '1 dzień', de: '1 Tag', pt: '1 dia' } },
  { add: { days: 5 }, labels: { ru: '5 дней', es: '5 días', en: '5 days', pl: '5 dni', de: '5 Tage', pt: '5 dias' } },
  { add: { days: 7 }, labels: { ru: '1 неделя', es: '1 semana', en: '1 week', pl: '1 tydzień', de: '1 Woche', pt: '1 semana' } },
  { add: { days: 14 }, labels: { ru: '2 недели', es: '2 semanas', en: '2 weeks', pl: '2 tygodnie', de: '2 Wochen', pt: '2 semanas' } },
  { add: { months: 1 }, labels: { ru: '1 месяц', es: '1 mes', en: '1 month', pl: '1 miesiąc', de: '1 Monat', pt: '1 mês' } },
  { add: { months: 2 }, labels: { ru: '2 месяца', es: '2 meses', en: '2 months', pl: '2 miesiące', de: '2 Monate', pt: '2 meses' } },
  { add: { months: 3 }, labels: { ru: '3 месяца', es: '3 meses', en: '3 months', pl: '3 miesiące', de: '3 Monate', pt: '3 meses' } },
  { add: { days: 100 }, labels: { ru: '100 дней', es: '100 días', en: '100 days', pl: '100 dni', de: '100 Tage', pt: '100 dias' } },
  { add: { months: 4 }, labels: { ru: '4 месяца', es: '4 meses', en: '4 months', pl: '4 miesiące', de: '4 Monate', pt: '4 meses' } },
  { add: { months: 5 }, labels: { ru: '5 месяцев', es: '5 meses', en: '5 months', pl: '5 miesięcy', de: '5 Monate', pt: '5 meses' } },
  { add: { months: 6 }, labels: { ru: '6 месяцев', es: '6 meses', en: '6 months', pl: '6 miesięcy', de: '6 Monate', pt: '6 meses' } },
  { add: { months: 7 }, labels: { ru: '7 месяцев', es: '7 meses', en: '7 months', pl: '7 miesięcy', de: '7 Monate', pt: '7 meses' } },
  { add: { months: 8 }, labels: { ru: '8 месяцев', es: '8 meses', en: '8 months', pl: '8 miesięcy', de: '8 Monate', pt: '8 meses' } },
  { add: { months: 9 }, labels: { ru: '9 месяцев', es: '9 meses', en: '9 months', pl: '9 miesięcy', de: '9 Monate', pt: '9 meses' } },
  { add: { months: 10 }, labels: { ru: '10 месяцев', es: '10 meses', en: '10 months', pl: '10 miesięcy', de: '10 Monate', pt: '10 meses' } },
  { add: { months: 11 }, labels: { ru: '11 месяцев', es: '11 meses', en: '11 months', pl: '11 miesięcy', de: '11 Monate', pt: '11 meses' } },
  { add: { years: 1 }, labels: { ru: '1 год', es: '1 año', en: '1 year', pl: '1 rok', de: '1 Jahr', pt: '1 ano' } },
  { add: { years: 2 }, labels: { ru: '2 года', es: '2 años', en: '2 years', pl: '2 lata', de: '2 Jahre', pt: '2 anos' } },
  { add: { years: 3 }, labels: { ru: '3 года', es: '3 años', en: '3 years', pl: '3 lata', de: '3 Jahre', pt: '3 anos' } },
  { add: { years: 4 }, labels: { ru: '4 года', es: '4 años', en: '4 years', pl: '4 lata', de: '4 Jahre', pt: '4 anos' } },
  { add: { years: 5 }, labels: { ru: '5 лет', es: '5 años', en: '5 years', pl: '5 lat', de: '5 Jahre', pt: '5 anos' } },
  { add: { years: 6 }, labels: { ru: '6 лет', es: '6 años', en: '6 years', pl: '6 lat', de: '6 Jahre', pt: '6 anos' } },
  { add: { years: 7 }, labels: { ru: '7 лет', es: '7 años', en: '7 years', pl: '7 lat', de: '7 Jahre', pt: '7 anos' } },
  { add: { years: 8 }, labels: { ru: '8 лет', es: '8 años', en: '8 years', pl: '8 lat', de: '8 Jahre', pt: '8 anos' } },
  { add: { years: 9 }, labels: { ru: '9 лет', es: '9 años', en: '9 years', pl: '9 lat', de: '9 Jahre', pt: '9 anos' } },
  { add: { years: 10 }, labels: { ru: '10 лет', es: '10 años', en: '10 years', pl: '10 lat', de: '10 Jahre', pt: '10 anos' } },
];
