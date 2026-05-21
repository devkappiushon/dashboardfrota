import * as XLSX from "xlsx";
import { z } from "zod";
import { normalizePlate } from "./utils";

// ----------------------------------------------------------
// Mapeamento de cabeçalhos da planilha FROTA CONSOLIDADA
// Aceita variações comuns (acento, case, abreviação) já normalizadas
// ----------------------------------------------------------

type FieldName =
  | "placa"
  | "modelo"
  | "versao"
  | "ano_fab"
  | "ano_mod"
  | "cor"
  | "motor"
  | "tanque_l"
  | "centro_custo"
  | "dono"
  | "renavam"
  | "chassi"
  | "valor_fipe"
  | "doc_ano"
  | "status"
  | "gravame"
  | "banco_alienacao"
  | "pct_jeronimo"
  | "pct_douglas"
  | "valor_jeronimo"
  | "valor_douglas"
  | "observacoes";

export const FIELD_LABELS: Record<FieldName, string> = {
  placa: "Placa",
  modelo: "Modelo",
  versao: "Versão",
  ano_fab: "Ano fab",
  ano_mod: "Ano mod",
  cor: "Cor",
  motor: "Motor",
  tanque_l: "Tanque (L)",
  centro_custo: "Centro de custo",
  dono: "Dono",
  renavam: "Renavam",
  chassi: "Chassi",
  valor_fipe: "Valor FIPE",
  doc_ano: "DOC",
  status: "Status",
  gravame: "Gravame",
  banco_alienacao: "Banco da alienação",
  pct_jeronimo: "% Jerônimo",
  pct_douglas: "% Douglas",
  valor_jeronimo: "Valor Jerônimo",
  valor_douglas: "Valor Douglas",
  observacoes: "Observações",
};

const FIELD_KEYS = Object.keys(FIELD_LABELS) as FieldName[];

// Aliases — todas em lowercase, sem acento, sem múltiplos espaços
const ALIASES: Record<FieldName, string[]> = {
  placa: ["placa"],
  modelo: ["modelo"],
  versao: ["versao", "versão"],
  ano_fab: ["ano fab", "ano fabricacao", "ano fabricação", "anofab"],
  ano_mod: ["ano mod", "ano modelo", "anomod"],
  cor: ["cor"],
  motor: ["motor"],
  tanque_l: ["tanque (l)", "tanque l", "tanque"],
  centro_custo: ["centro de custo", "centro custo", "centro"],
  dono: ["dono", "proprietario", "proprietário"],
  renavam: ["renavam"],
  chassi: ["chassi"],
  valor_fipe: ["valor fipe (r$)", "valor fipe", "fipe"],
  doc_ano: ["doc"],
  status: ["status"],
  gravame: ["gravame"],
  banco_alienacao: ["banco da alienacao", "banco da alienação", "banco alienacao"],
  pct_jeronimo: ["% jeronimo", "% jerônimo", "pct jeronimo"],
  pct_douglas: ["% douglas", "pct douglas"],
  valor_jeronimo: ["valor jeronimo (r$)", "valor jeronimo", "valor jerônimo (r$)", "valor jerônimo"],
  valor_douglas: ["valor douglas (r$)", "valor douglas"],
  observacoes: ["observacoes", "observações", "obs"],
};

function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function suggestMapping(headers: string[]): Record<string, FieldName | "ignore"> {
  const mapping: Record<string, FieldName | "ignore"> = {};
  for (const raw of headers) {
    if (!raw) continue;
    const n = norm(raw);
    let matched: FieldName | null = null;
    for (const field of FIELD_KEYS) {
      if (ALIASES[field].some((a) => a === n)) {
        matched = field;
        break;
      }
    }
    mapping[raw] = matched ?? "ignore";
  }
  return mapping;
}

// ----------------------------------------------------------
// Parse de uma célula em valor tipado
// ----------------------------------------------------------

function parseNumber(v: unknown): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") return v;
  const s = String(v)
    .replace(/r\$|\s/gi, "")
    .replace(/\./g, "")
    .replace(",", ".");
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

function parsePercent(v: unknown): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") return v <= 1 ? v * 100 : v;
  const s = String(v).replace(/%/g, "").replace(",", ".").trim();
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

function parseInt32(v: unknown): number | null {
  const n = parseNumber(v);
  return n == null ? null : Math.round(n);
}

function parseStatus(v: unknown): string | null {
  if (v == null || v === "") return null;
  const s = String(v).toLowerCase().trim();
  if (s.includes("ativ")) return "em atividade";
  if (s.includes("oficina")) return "oficina";
  if (s.includes("vendid")) return "vendido";
  if (s.includes("baix")) return "baixado";
  if (s.includes("inativ")) return "inativo";
  return s;
}

function parseGravame(v: unknown): string | null {
  if (v == null || v === "") return null;
  const s = String(v).toLowerCase().trim();
  if (s.includes("alienad")) return "alienado";
  if (s.includes("nada")) return "nada consta";
  return null;
}

function parseText(v: unknown): string | null {
  if (v == null || v === "") return null;
  return String(v).trim();
}

function parsePlate(v: unknown): string | null {
  if (v == null || v === "") return null;
  return normalizePlate(String(v));
}

// ----------------------------------------------------------
// Validação Zod do registro final
// ----------------------------------------------------------

const VehicleRowSchema = z.object({
  placa: z.string().regex(/^[A-Z0-9]{6,8}$/, "Placa inválida"),
  modelo: z.string().nullable(),
  versao: z.string().nullable(),
  ano_fab: z.number().int().nullable(),
  ano_mod: z.number().int().nullable(),
  cor: z.string().nullable(),
  motor: z.string().nullable(),
  tanque_l: z.number().int().nullable(),
  centro_custo: z.string().nullable(),
  dono: z.string().nullable(),
  renavam: z.string().nullable(),
  chassi: z.string().nullable(),
  valor_fipe: z.number().nullable(),
  doc_ano: z.number().int().nullable(),
  status: z.string().nullable(),
  gravame: z.string().nullable(),
  banco_alienacao: z.string().nullable(),
  pct_jeronimo: z.number().nullable(),
  pct_douglas: z.number().nullable(),
  valor_jeronimo: z.number().nullable(),
  valor_douglas: z.number().nullable(),
  observacoes: z.string().nullable(),
});

export type VehicleRow = z.infer<typeof VehicleRowSchema>;

type RawRow = Record<string, unknown>;

const PARSERS: Record<FieldName, (v: unknown) => unknown> = {
  placa: parsePlate,
  modelo: parseText,
  versao: parseText,
  ano_fab: parseInt32,
  ano_mod: parseInt32,
  cor: parseText,
  motor: parseText,
  tanque_l: parseInt32,
  centro_custo: parseText,
  dono: parseText,
  renavam: parseText,
  chassi: parseText,
  valor_fipe: parseNumber,
  doc_ano: parseInt32,
  status: parseStatus,
  gravame: parseGravame,
  banco_alienacao: parseText,
  pct_jeronimo: parsePercent,
  pct_douglas: parsePercent,
  valor_jeronimo: parseNumber,
  valor_douglas: parseNumber,
  observacoes: parseText,
};

export type ParsedSheet = {
  headers: string[];
  rows: RawRow[];
};

export async function readSheet(file: File): Promise<ParsedSheet> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const sheetName = wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<RawRow>(sheet, { defval: null, raw: false });
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  return { headers, rows };
}

export type RowResult =
  | { ok: true; value: VehicleRow }
  | { ok: false; error: string; raw: RawRow };

export function transformRows(
  rows: RawRow[],
  mapping: Record<string, FieldName | "ignore">,
): RowResult[] {
  return rows.map((raw): RowResult => {
    // Linhas-resumo (TOTAL FROTA) ou linhas em branco
    const allEmpty = Object.values(raw).every((v) => v == null || v === "");
    if (allEmpty) return { ok: false, error: "linha vazia", raw };

    const out: Partial<VehicleRow> = {
      modelo: null, versao: null, ano_fab: null, ano_mod: null, cor: null, motor: null,
      tanque_l: null, centro_custo: null, dono: null, renavam: null, chassi: null,
      valor_fipe: null, doc_ano: null, status: null, gravame: null, banco_alienacao: null,
      pct_jeronimo: null, pct_douglas: null, valor_jeronimo: null, valor_douglas: null,
      observacoes: null,
    };

    for (const [header, field] of Object.entries(mapping)) {
      if (field === "ignore") continue;
      const parser = PARSERS[field];
      (out as Record<string, unknown>)[field] = parser(raw[header]);
    }

    if (!out.placa) return { ok: false, error: "sem placa", raw };

    const result = VehicleRowSchema.safeParse(out);
    if (!result.success) {
      return { ok: false, error: result.error.issues[0]?.message ?? "inválido", raw };
    }
    return { ok: true, value: result.data };
  });
}
