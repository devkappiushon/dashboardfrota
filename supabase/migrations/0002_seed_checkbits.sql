-- Itens padrão do checkbits — checklist de integridade do veículo
-- Editáveis depois pela tela /config

insert into public.checkbits_items_catalog (label, sort_order) values
  ('Pneus (calibragem e desgaste)', 10),
  ('Nível de óleo do motor', 20),
  ('Nível de água do radiador', 30),
  ('Nível do fluido de freio', 40),
  ('Nível do fluido do limpador', 50),
  ('Faróis, lanternas e setas', 60),
  ('Luzes de freio', 70),
  ('Buzina', 80),
  ('Palhetas e limpador de para-brisa', 90),
  ('Cinto de segurança (todos os assentos)', 100),
  ('Espelhos retrovisores', 110),
  ('Bateria (terminais e fixação)', 120),
  ('Triângulo, macaco e chave de roda', 130),
  ('Extintor de incêndio (validade e pressão)', 140),
  ('Estepe (estado e calibragem)', 150),
  ('Documentação do veículo (CRLV)', 160),
  ('Lataria e parachoques (avarias)', 170),
  ('Adesivagem e identificação visual', 180),
  ('Cabine interna (limpeza e itens soltos)', 190),
  ('Rastreador funcionando (status no app Cobli)', 200)
on conflict do nothing;
