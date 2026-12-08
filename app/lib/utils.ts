// utility functions
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  NomiStazioni,
  Stazione,
  Subtratta,
  TracciaCorrente,
  Treno,
} from "./definitions";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const modelloGiornaliero = [
  // ANDATA
  { stazione: "Torre Spaventa", arrivo: null, partenza: "10:43:00" },
  { stazione: "Prato Terra", arrivo: "10:55:00", partenza: "10:57:00" },
  { stazione: "Rocca Pietrosa", arrivo: "11:12:00", partenza: "11:15:00" },
  { stazione: "Villa Pietrosa", arrivo: "11:25:00", partenza: "11:27:00" },
  { stazione: "Villa Santa Maria", arrivo: "11:40:00", partenza: "11:42:00" },
  { stazione: "Pietra Santa Maria", arrivo: "11:55:00", partenza: "11:58:00" },
  { stazione: "Castro Marino", arrivo: "12:10:00", partenza: "12:12:00" },
  { stazione: "Porto Spigola", arrivo: "12:22:00", partenza: "12:25:00" },
  { stazione: "Porto San Felice", arrivo: "12:38:00", partenza: "12:40:00" },
  { stazione: "Villa San Felice", arrivo: "12:55:00", partenza: null },
];

const modelloGiornalieroRitorno = [
  // RITORNO
  { stazione: "Villa San Felice", arrivo: null, partenza: "13:15:00" },
  { stazione: "Porto San Felice", arrivo: "13:30:00", partenza: "13:32:00" },
  { stazione: "Porto Spigola", arrivo: "13:45:00", partenza: "13:48:00" },
  { stazione: "Castro Marino", arrivo: "13:58:00", partenza: "14:00:00" },
  { stazione: "Pietra Santa Maria", arrivo: "14:12:00", partenza: "14:15:00" },
  { stazione: "Villa Santa Maria", arrivo: "14:28:00", partenza: "14:30:00" },
  { stazione: "Villa Pietrosa", arrivo: "14:43:00", partenza: "14:45:00" },
  { stazione: "Rocca Pietrosa", arrivo: "14:55:00", partenza: "14:58:00" },
  { stazione: "Prato Terra", arrivo: "15:13:00", partenza: "15:15:00" },
  { stazione: "Torre Spaventa", arrivo: "15:27:00", partenza: null },
];

type TracciaCorrenteDefault = Omit<TracciaCorrente, "convoglio">;
export function generaTracce(
  dataInizio: Date,
  dataFine: Date,
): TracciaCorrenteDefault[] {
  if (dataInizio > dataFine) {
    const temp: Date = dataInizio;
    dataInizio = dataFine;
    dataFine = temp;
  }

  const tutteLeTracce: TracciaCorrenteDefault[] = [];
  for (
    let giorni = 0;
    giorni <= (dataFine.getTime() - dataInizio.getTime()) / (1000 * 3600 * 24);
    giorni++
  ) {
    const dataTraccia = new Date(
      dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni,
    );

    modelloGiornaliero.forEach((modello) => {
      tutteLeTracce.push({
        stazione: modello.stazione,
        orario_arrivo: creaTimestamp(dataTraccia, modello.arrivo),
        orario_partenza: creaTimestamp(dataTraccia, modello.partenza),
        data: new Date(dataTraccia.getTime()),
        treno: 1,
      });
    });

    modelloGiornalieroRitorno.forEach((modello) => {
      tutteLeTracce.push({
        stazione: modello.stazione,
        orario_arrivo: creaTimestamp(dataTraccia, modello.arrivo),
        orario_partenza: creaTimestamp(dataTraccia, modello.partenza),
        data: new Date(dataTraccia.getTime()),
        treno: 2,
      });
    });
  }

  return tutteLeTracce;
}

export function generaTreno(dataInizio: Date, dataFine: Date): Treno[] {
  if (dataInizio > dataFine) {
    const temp: Date = dataInizio;
    dataInizio = dataFine;
    dataFine = temp;
  }

  const treni: Treno[] = [];

  for (
    let giorni = 0;
    giorni <= (dataFine.getTime() - dataInizio.getTime()) / (1000 * 3600 * 24);
    giorni++
  ) {
    treni.push({
      codice: 1,
      data: new Date(dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni),
      convoglio: 1,
    });

    treni.push({
      codice: 2,
      data: new Date(dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni),
      convoglio: 1,
    });
  }
  return treni;
}

export function generaSubtratte(dataInizio: Date, dataFine: Date): Subtratta[] {
  if (dataInizio > dataFine) {
    const temp: Date = dataInizio;
    dataInizio = dataFine;
    dataFine = temp;
  }

  const subtratte: Subtratta[] = [];
  for (
    let giorni = 0;
    giorni <= (dataFine.getTime() - dataInizio.getTime()) / (1000 * 3600 * 24);
    giorni++
  ) {
    for (let i = 0; i < modelloGiornaliero.length - 1; i++) {
      subtratte.push({
        stazione_a: modelloGiornaliero[i].stazione as NomiStazioni,
        stazione_b: modelloGiornaliero[i + 1].stazione as NomiStazioni,
        inizio_occupazione: creaTimestamp(
          new Date(dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni),
          modelloGiornaliero[i].partenza,
        ),
        fine_occupazione: creaTimestamp(
          new Date(dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni),
          modelloGiornaliero[i + 1].arrivo,
        ),
        codice_treno: 1,
        data_treno: new Date(
          dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni,
        ),
      });
    }

    for (let i = 0; i < modelloGiornalieroRitorno.length - 1; i++) {
      subtratte.push({
        stazione_a: modelloGiornalieroRitorno[i].stazione as NomiStazioni,
        stazione_b: modelloGiornalieroRitorno[i + 1].stazione as NomiStazioni,
        inizio_occupazione: creaTimestamp(
          new Date(dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni),
          modelloGiornalieroRitorno[i].partenza,
        ),
        fine_occupazione: creaTimestamp(
          new Date(dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni),
          modelloGiornalieroRitorno[i + 1].arrivo,
        ),
        codice_treno: 2,
        data_treno: new Date(
          dataInizio.getTime() + 24 * 60 * 60 * 1000 * giorni,
        ),
      });
    }
  }
  return subtratte;
}

// gestione orari
export function creaTimestamp(
  data: Date,
  orario: string | null,
): string | null {
  if (!orario) return null;

  const dataISO = data.toISOString().slice(0, 10);

  return fromZonedTime(`${dataISO}T${orario}`, "Europe/Rome").toISOString();
}

// restituisce la somma in minuti e i giorni aggiunti dall'orario iniziale
// export function sommaMinuti(
//   orario: string,
//   minutiDaAggiungere: number | string,
// ) {
//   // 1. Uniformiamo la virgola in punto se viene passata una stringa (es. "3,5" -> 3.5)
//   const minutiFloat =
//     typeof minutiDaAggiungere === "string"
//       ? parseFloat(minutiDaAggiungere.replace(",", "."))
//       : minutiDaAggiungere;

//   // 2. Convertiamo i minuti decimali in secondi totali (es. 3.5 * 60 = 210 secondi)
//   const secondiDaAggiungere = Math.round(minutiFloat * 60);

//   // 3. Dividiamo l'orario di ingresso ("hh:mm" o "hh:mm:ss")
//   const parti = orario.split(":");
//   const ore = parseInt(parti[0], 10);
//   const minuti = parseInt(parti[1], 10);
//   const secondi = parti[2] ? parseInt(parti[2], 10) : 0;

//   // 4. Calcoliamo i secondi totali dall'inizio del giorno
//   // Un giorno intero ha 86400 secondi (24 * 60 * 60)
//   let secondiTotali = ore * 3600 + minuti * 60 + secondi + secondiDaAggiungere;
//   const differenzaGiorni = Math.floor(secondiTotali / 86400);

//   // 5. Gestiamo il cambio di giorno (modulo 86400)
//   secondiTotali = secondiTotali % 86400;
//   if (secondiTotali < 0) {
//     secondiTotali += 86400;
//   }

//   // 6. Ricalcoliamo ore, minuti e secondi finali
//   const nuoveOre = Math.floor(secondiTotali / 3600);
//   const restoOre = secondiTotali % 3600;
//   const nuoviMinuti = Math.floor(restoOre / 60);
//   const nuoviSecondi = restoOre % 60;

//   // 7. Formattiamo in "hh:mm:ss"
//   const hh = String(nuoveOre).padStart(2, "0");
//   const mm = String(nuoviMinuti).padStart(2, "0");
//   const ss = String(nuoviSecondi).padStart(2, "0");

//   return [`${hh}:${mm}:${ss}`, differenzaGiorni];
// }

export function sommaMinutiTimestamp(
  timestamp: string,
  minutiDaAggiungere: number | string,
): string {
  const minuti =
    typeof minutiDaAggiungere === "string"
      ? parseFloat(minutiDaAggiungere.replace(",", "."))
      : minutiDaAggiungere;
  const data = new Date(timestamp);

  if (!Number.isFinite(data.getTime()) || !Number.isFinite(minuti)) {
    throw new Error("Timestamp o minuti non validi");
  }

  data.setTime(data.getTime() + Math.round(minuti * 60_000));
  return data.toISOString();
}

function giornoPrecedente(data: string): string {
  const risultato = new Date(`${data}T00:00:00.000Z`);

  if (Number.isNaN(risultato.getTime())) {
    throw new Error("Data non valida");
  }

  risultato.setUTCDate(risultato.getUTCDate() - 1);
  return risultato.toISOString().slice(0, 10);
}

export function differenzaInMinuti(
  timestamp1: string,
  timestamp2: string,
): number {
  const start = new Date(timestamp1);
  const end = new Date(timestamp2);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) {
    throw new Error("Invalid timestamp.");
  }

  return (end.getTime() - start.getTime()) / 60_000;
}

export async function distanzaStazioni(
  speed: number,
  stazioni: Stazione[],
): Promise<number[]> {
  const tempi = [];
  for (let i = 1; i < stazioni.length; i++) {
    tempi.push(((stazioni[i].km - stazioni[i - 1].km) * 60) / speed);
  }
  console.log(tempi);
  return tempi;
}

export function formattaTimeStamp(timestamp: string) {
  const formattata = new Date(timestamp).toLocaleString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Rome",
  });
  return formattata;
}

export function estraiData(timestamp: string | Date | null): string | null {
  if (!timestamp) return null;

  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) {
    throw new Error("Timestamp non valido");
  }

  return formatInTimeZone(d, "Europe/Rome", "yyyy-MM-dd");
}

export function parseTimeToMinutes(
  val: string | Date | null | undefined,
): number | null {
  if (!val) return null;

  if (val instanceof Date) {
    if (isNaN(val.getTime())) return null;
    const formatter = new Intl.DateTimeFormat("it-IT", {
      timeZone: "Europe/Rome",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false,
    });
    const parts = formatter.formatToParts(val);
    const h = parseInt(parts.find((p) => p.type === "hour")?.value || "0", 10);
    const m = parseInt(
      parts.find((p) => p.type === "minute")?.value || "0",
      10,
    );
    const s = parseInt(
      parts.find((p) => p.type === "second")?.value || "0",
      10,
    );
    return h * 60 + m + s / 60;
  }

  const str = String(val).trim();
  if (str.includes("T") || str.includes("-")) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      const formatter = new Intl.DateTimeFormat("it-IT", {
        timeZone: "Europe/Rome",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hour12: false,
      });
      const parts = formatter.formatToParts(d);
      const h = parseInt(
        parts.find((p) => p.type === "hour")?.value || "0",
        10,
      );
      const m = parseInt(
        parts.find((p) => p.type === "minute")?.value || "0",
        10,
      );
      const s = parseInt(
        parts.find((p) => p.type === "second")?.value || "0",
        10,
      );
      return h * 60 + m + s / 60;
    }
  }

  const match = str.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (match) {
    const h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const s = match[3] ? parseInt(match[3], 10) : 0;
    return h * 60 + m + s / 60;
  }

  return null;
}

export function formatOrario(val: string | Date | null | undefined): string {
  if (!val) return "-";
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return "-";
    return new Intl.DateTimeFormat("it-IT", {
      timeZone: "Europe/Rome",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(val);
  }
  const str = String(val).trim();
  if (str.includes("T") || str.includes("-")) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      return new Intl.DateTimeFormat("it-IT", {
        timeZone: "Europe/Rome",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(d);
    }
  }
  const match = str.match(/(\d{1,2}):(\d{2})/);
  if (match) {
    return `${match[1].padStart(2, "0")}:${match[2]}`;
  }
  return str.slice(0, 5);
}

export const confrontaArray = <T>(arr1: T[], arr2: T[]): boolean =>
  arr1.some((item) => arr2.includes(item));
