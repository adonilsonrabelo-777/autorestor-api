-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_EtapaRestauracao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "idOs" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "dataRegistro" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visivelPublicamente" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "EtapaRestauracao_idOs_fkey" FOREIGN KEY ("idOs") REFERENCES "OrdemServico" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_EtapaRestauracao" ("dataRegistro", "descricao", "id", "idOs", "titulo") SELECT "dataRegistro", "descricao", "id", "idOs", "titulo" FROM "EtapaRestauracao";
DROP TABLE "EtapaRestauracao";
ALTER TABLE "new_EtapaRestauracao" RENAME TO "EtapaRestauracao";
CREATE INDEX "EtapaRestauracao_idOs_idx" ON "EtapaRestauracao"("idOs");
CREATE TABLE "new_MidiaEtapa" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "idEtapa" TEXT NOT NULL,
    "urlArquivo" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "dataUpload" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visivelPublicamente" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "MidiaEtapa_idEtapa_fkey" FOREIGN KEY ("idEtapa") REFERENCES "EtapaRestauracao" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_MidiaEtapa" ("dataUpload", "id", "idEtapa", "tipo", "urlArquivo") SELECT "dataUpload", "id", "idEtapa", "tipo", "urlArquivo" FROM "MidiaEtapa";
DROP TABLE "MidiaEtapa";
ALTER TABLE "new_MidiaEtapa" RENAME TO "MidiaEtapa";
CREATE INDEX "MidiaEtapa_idEtapa_idx" ON "MidiaEtapa"("idEtapa");
CREATE TABLE "new_OrdemServico" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "idVeiculo" TEXT NOT NULL,
    "dataInicio" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataPrevisao" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'ABERTA',
    "descricaoGeral" TEXT NOT NULL,
    "visivelPublicamente" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "OrdemServico_idVeiculo_fkey" FOREIGN KEY ("idVeiculo") REFERENCES "Veiculo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_OrdemServico" ("createdAt", "dataInicio", "dataPrevisao", "descricaoGeral", "id", "idVeiculo", "status", "updatedAt") SELECT "createdAt", "dataInicio", "dataPrevisao", "descricaoGeral", "id", "idVeiculo", "status", "updatedAt" FROM "OrdemServico";
DROP TABLE "OrdemServico";
ALTER TABLE "new_OrdemServico" RENAME TO "OrdemServico";
CREATE INDEX "OrdemServico_idVeiculo_idx" ON "OrdemServico"("idVeiculo");
CREATE INDEX "OrdemServico_status_idx" ON "OrdemServico"("status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
