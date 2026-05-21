import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getVehicle, updateVehicle, upsertVehicles } from "./api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toaster";
import { useAuth } from "@/features/auth/useAuth";
import { normalizePlate } from "@/lib/utils";

const Schema = z.object({
  placa: z
    .string()
    .min(1, "obrigatório")
    .transform((s) => normalizePlate(s))
    .refine((s) => /^[A-Z0-9]{6,8}$/.test(s), "placa inválida"),
  modelo: z.string().optional(),
  versao: z.string().optional(),
  ano_fab: z.coerce.number().int().optional().or(z.literal("").transform(() => undefined)),
  ano_mod: z.coerce.number().int().optional().or(z.literal("").transform(() => undefined)),
  cor: z.string().optional(),
  motor: z.string().optional(),
  tanque_l: z.coerce.number().int().optional().or(z.literal("").transform(() => undefined)),
  centro_custo: z.string().optional(),
  dono: z.string().optional(),
  renavam: z.string().optional(),
  chassi: z.string().optional(),
  valor_fipe: z.coerce.number().optional().or(z.literal("").transform(() => undefined)),
  doc_ano: z.coerce.number().int().optional().or(z.literal("").transform(() => undefined)),
  status: z.enum(["em atividade", "oficina", "inativo", "vendido", "baixado"]),
  gravame: z.enum(["alienado", "nada consta"]).optional().or(z.literal("").transform(() => undefined)),
  banco_alienacao: z.string().optional(),
  observacoes: z.string().optional(),
});

type FormValues = z.infer<typeof Schema>;

export function VehicleForm() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);

  const { data: existing, isLoading: loadingExisting } = useQuery({
    queryKey: ["vehicle", id],
    queryFn: () => getVehicle(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: { status: "em atividade" },
  });

  React.useEffect(() => {
    if (!existing) return;
    reset({
      placa: existing.placa,
      modelo: existing.modelo ?? undefined,
      versao: existing.versao ?? undefined,
      ano_fab: (existing.ano_fab ?? undefined) as unknown as number | undefined,
      ano_mod: (existing.ano_mod ?? undefined) as unknown as number | undefined,
      cor: existing.cor ?? undefined,
      motor: existing.motor ?? undefined,
      tanque_l: (existing.tanque_l ?? undefined) as unknown as number | undefined,
      centro_custo: existing.centro_custo ?? undefined,
      dono: existing.dono ?? undefined,
      renavam: existing.renavam ?? undefined,
      chassi: existing.chassi ?? undefined,
      valor_fipe: (existing.valor_fipe ?? undefined) as unknown as number | undefined,
      doc_ano: (existing.doc_ano ?? undefined) as unknown as number | undefined,
      status: existing.status,
      gravame: existing.gravame ?? undefined,
      banco_alienacao: existing.banco_alienacao ?? undefined,
      observacoes: existing.observacoes ?? undefined,
    });
  }, [existing, reset]);

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload: Record<string, unknown> = { ...values };
      for (const k of Object.keys(payload)) {
        if (payload[k] === "" || payload[k] === undefined) payload[k] = null;
      }
      payload.placa = values.placa;
      if (isEdit) {
        await updateVehicle(id!, payload);
        return;
      }
      await upsertVehicles([payload as Record<string, unknown> & { placa: string }]);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      qc.invalidateQueries({ queryKey: ["vehicle", id] });
      toast({ title: isEdit ? "Veículo atualizado" : "Veículo cadastrado", variant: "success" });
      navigate(isEdit ? `/veiculos/${id}` : "/veiculos");
    },
    onError: (e: Error) =>
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" }),
  });

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-fluid-sm text-muted-foreground">
          Apenas administradores podem {isEdit ? "editar" : "cadastrar"} veículos.
        </CardContent>
      </Card>
    );
  }

  if (isEdit && loadingExisting) {
    return <p className="text-muted-foreground">Carregando…</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-fluid-2xl font-bold">
          {isEdit ? `Editar veículo · ${existing?.placa ?? ""}` : "Novo veículo"}
        </h1>
        <p className="text-fluid-sm text-muted-foreground">
          {isEdit
            ? "Altere os campos desejados e clique em Salvar."
            : "Para múltiplos veículos de uma vez, use Importar planilha na listagem."}
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Dados</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((v) => mutation.mutate(v))}
            className="grid gap-4 sm:grid-cols-2"
          >
            <FormField label="Placa" error={errors.placa?.message} required>
              <Input {...register("placa")} className="font-mono uppercase" />
            </FormField>
            <FormField label="Status">
              <Select {...register("status")}>
                <option value="em atividade">em atividade</option>
                <option value="oficina">oficina</option>
                <option value="inativo">inativo</option>
                <option value="vendido">vendido</option>
                <option value="baixado">baixado</option>
              </Select>
            </FormField>
            <FormField label="Modelo">
              <Input {...register("modelo")} placeholder="HILUX" />
            </FormField>
            <FormField label="Versão">
              <Input {...register("versao")} placeholder="CD LOW 4X4" />
            </FormField>
            <FormField label="Ano fabricação" error={errors.ano_fab?.message}>
              <Input type="number" {...register("ano_fab")} />
            </FormField>
            <FormField label="Ano modelo" error={errors.ano_mod?.message}>
              <Input type="number" {...register("ano_mod")} />
            </FormField>
            <FormField label="Cor">
              <Input {...register("cor")} />
            </FormField>
            <FormField label="Motor">
              <Input {...register("motor")} placeholder="2.8" />
            </FormField>
            <FormField label="Tanque (L)">
              <Input type="number" {...register("tanque_l")} />
            </FormField>
            <FormField label="Centro de custo">
              <Input {...register("centro_custo")} />
            </FormField>
            <FormField label="Dono">
              <Input {...register("dono")} placeholder="DMF" />
            </FormField>
            <FormField label="DOC (ano)">
              <Input type="number" {...register("doc_ano")} />
            </FormField>
            <FormField label="RENAVAM">
              <Input {...register("renavam")} className="font-mono" />
            </FormField>
            <FormField label="Chassi">
              <Input {...register("chassi")} className="font-mono uppercase" />
            </FormField>
            <FormField label="Valor FIPE (R$)">
              <Input type="number" step="0.01" {...register("valor_fipe")} />
            </FormField>
            <FormField label="Gravame">
              <Select {...register("gravame")}>
                <option value="">—</option>
                <option value="nada consta">nada consta</option>
                <option value="alienado">alienado</option>
              </Select>
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Banco da alienação">
                <Input {...register("banco_alienacao")} placeholder="EMPRESTIMO BRADESCO" />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="Observações">
                <Textarea rows={3} {...register("observacoes")} />
              </FormField>
            </div>

            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button variant="outline" type="button" onClick={() => navigate(-1)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting || mutation.isPending}>
                {mutation.isPending ? "Salvando…" : isEdit ? "Salvar" : "Cadastrar"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function FormField({
  label,
  children,
  error,
  required,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
