-- CreateTable
CREATE TABLE "UnhomologatedEquipment" (
    "id" TEXT NOT NULL,
    "manufacturer" TEXT NOT NULL,
    "modelName" TEXT NOT NULL,
    "hardware" TEXT NOT NULL,
    "firmwareVersion" TEXT NOT NULL,
    "packageVersion" TEXT,
    "serialNumber" TEXT,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UnhomologatedEquipment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UnhomologatedEquipment_manufacturer_modelName_hardware_fir_key" ON "UnhomologatedEquipment"("manufacturer", "modelName", "hardware", "firmwareVersion");
