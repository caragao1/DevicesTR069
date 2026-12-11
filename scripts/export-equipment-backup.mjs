// Gera um backup em JSON de tudo que já está cadastrado no sistema: o
// catálogo manual (DeviceModel + Limitation) e as capacidades vindas do ACS
// (EquipmentCapability + UnhomologatedEquipment).
//
// Rode com o mesmo DATABASE_URL do ambiente que você quer copiar:
//   node scripts/export-equipment-backup.mjs
//
// Grava em backups/<timestamp>.json (pasta fora do git, ver .gitignore) e
// imprime um resumo das contagens no terminal.
import { PrismaClient } from "@prisma/client";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

async function main() {
  const [deviceModels, equipmentCapabilities, unhomologatedEquipment] = await Promise.all([
    prisma.deviceModel.findMany({
      include: { limitations: true },
      orderBy: [{ manufacturer: "asc" }, { modelName: "asc" }],
    }),
    prisma.equipmentCapability.findMany({
      orderBy: [{ manufacturer: "asc" }, { modelName: "asc" }, { hardware: "asc" }, { firmwareVersion: "asc" }],
    }),
    prisma.unhomologatedEquipment.findMany({
      orderBy: [{ manufacturer: "asc" }, { modelName: "asc" }],
    }),
  ]);

  const generatedAt = new Date().toISOString();
  const backup = {
    generatedAt,
    counts: {
      deviceModels: deviceModels.length,
      limitations: deviceModels.reduce((n, m) => n + m.limitations.length, 0),
      equipmentCapabilities: equipmentCapabilities.length,
      unhomologatedEquipment: unhomologatedEquipment.length,
    },
    deviceModels,
    equipmentCapabilities,
    unhomologatedEquipment,
  };

  const dir = path.join(process.cwd(), "backups");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `equipamentos-${generatedAt.replace(/[:.]/g, "-")}.json`);
  writeFileSync(file, JSON.stringify(backup, null, 2));

  console.log(`Backup salvo em ${file}`);
  console.table(backup.counts);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
