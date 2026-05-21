import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { upsertVehicles } from "./api";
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
  observacoes: z.string().optional(),
});

type FormValues = z.infer<typeof Schema>;

export function VehicleForm() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { isAdmin } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: { status: "em atividade" },
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload: Record<string, unknown> = { ...values };
      // Limpa strings vazias para null no banco
      for (const k of Object.keys(payload)) {
        if (payload[k] === "" || payload[k] === undefined) payload[k] = null;
      }
      payload.placa = values.placa;
      return upsertVehicles([payload as Record<string, unknown> & { placa: string }]);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      toast({ title: "Veículo cadastrado", variant: "success" });
      navigate("/veiculos");
    },
    onError: (e: Error) =>
      toast({ title: "Erro ao cadastrar", description: e.message, variant: "destructive" }),
  });

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-fluid-sm text-muted-foreground">
          Apenas administradores podem cadastrar veículos.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-fluid-2xl font-bold">Novo veículo</h1>
        <p className="text-fluid-sm text-muted-foreground">
          Para múltiplos veículos de uma vez, use <strong>Importar planilha</strong> na listagem.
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
                {mutation.isPending ? "Salvando…" : "Cadastrar"}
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
