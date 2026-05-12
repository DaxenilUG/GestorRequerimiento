import ExcelJS from "exceljs";

const applyBorder = (cell) => {
  cell.border = {
    top: { style: "thin", color: { argb: "000000" } },
    left: { style: "thin", color: { argb: "000000" } },
    bottom: { style: "thin", color: { argb: "000000" } },
    right: { style: "thin", color: { argb: "000000" } }
  };
};

const applyCentered = (cell) => {
  cell.alignment = {
    vertical: "middle",
    horizontal: "center",
    wrapText: true
  };
};

export const buildOrderWorkbook = async (order) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Requerimiento", {
    views: [{ showGridLines: false, zoomScale: 90 }]
  });

  worksheet.columns = [
    { width: 8 },
    { width: 22 },
    { width: 18 },
    { width: 18 },
    { width: 18 },
    { width: 16 },
    { width: 14 },
    { width: 14 },
    { width: 20 },
    { width: 16 },
    { width: 16 },
    { width: 16 },
    { width: 16 },
    { width: 18 }
  ];

  worksheet.mergeCells("A1:D1");
  worksheet.mergeCells("E1:J1");
  worksheet.mergeCells("K1:N1");
  worksheet.mergeCells("A2:N2");
  worksheet.mergeCells("A3:D3");
  worksheet.mergeCells("E3:J3");
  worksheet.mergeCells("K3:N3");
  worksheet.mergeCells("A4:D4");
  worksheet.mergeCells("E4:J4");
  worksheet.mergeCells("K4:N4");

  worksheet.getRow(1).height = 28;
  worksheet.getRow(2).height = 24;
  worksheet.getRow(3).height = 24;
  worksheet.getRow(4).height = 24;
  worksheet.getRow(5).height = 22;

  worksheet.getCell("A1").value = "REQUERIMIENTO DE COMPRAS DE MATERIALES";
  worksheet.getCell("E1").value = "Codigo: A / D / 049                                Edicion: 0";
  worksheet.getCell("K1").value = "INMATOSA";
  worksheet.getCell("A2").value = "REQUERIMIENTO PARA TRABAJOS";
  worksheet.getCell("A3").value = `SUPERVISOR: ${order.solicitante}`;
  worksheet.getCell("E3").value = `FECHA:${order.fecha_solicitud_excel}`;
  worksheet.getCell("K3").value = `LUGAR DE ENTREGA: ${order.lugar_entrega}`;
  worksheet.getCell("A4").value = `CODIGO DE OBRA: ${order.codigo_obra}`;
  worksheet.getCell("E4").value = `PLANTA: ${order.planta}`;
  worksheet.getCell("K4").value = `FECHA DE ENTREGA: ${order.fecha_entrega_excel}`;

  ["A1", "E1", "K1", "A2", "A3", "E3", "K3", "A4", "E4", "K4"].forEach((ref) => {
    const cell = worksheet.getCell(ref);
    cell.font = { bold: true, size: ref === "A2" ? 15 : 12 };
    applyCentered(cell);
    applyBorder(cell);
  });

  const headers = ["No.", "DESCRIPCION", "UNIDAD DE MEDIDA", "CANTIDAD", "OBSERVACIONES", "FECHA DE RECEPCION"];
  const headerRanges = [
    "A5:A5",
    "B5:G5",
    "H5:I5",
    "J5:J5",
    "K5:M5",
    "N5:N5"
  ];

  headerRanges.forEach((range, index) => {
    worksheet.mergeCells(range);
    const startCell = range.split(":")[0];
    const cell = worksheet.getCell(startCell);
    cell.value = headers[index];
    cell.font = { bold: true, size: 11 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "EDEDED" }
    };
    applyCentered(cell);
    applyBorder(cell);
  });

  const minimumRows = Math.max(order.detalle.length, 15);

  for (let index = 0; index < minimumRows; index += 1) {
    const rowNumber = 6 + index;
    const detail = order.detalle[index];

    worksheet.mergeCells(`B${rowNumber}:G${rowNumber}`);
    worksheet.mergeCells(`H${rowNumber}:I${rowNumber}`);
    worksheet.mergeCells(`K${rowNumber}:M${rowNumber}`);

    worksheet.getRow(rowNumber).height = 26;

    worksheet.getCell(`A${rowNumber}`).value = index + 1;
    worksheet.getCell(`B${rowNumber}`).value = detail?.nombre_material || "";
    worksheet.getCell(`H${rowNumber}`).value = detail?.unidad_medida || "";
    worksheet.getCell(`J${rowNumber}`).value = detail?.cantidad_solicitada || "";
    worksheet.getCell(`K${rowNumber}`).value = detail?.observacion || "";
    worksheet.getCell(`N${rowNumber}`).value = detail?.fecha_recepcion || "";

    ["A", "B", "H", "J", "K", "N"].forEach((column) => {
      const cell = worksheet.getCell(`${column}${rowNumber}`);
      cell.alignment = {
        vertical: "middle",
        horizontal: column === "B" || column === "K" ? "left" : "center",
        wrapText: true
      };
      applyBorder(cell);
    });
  }

  const evidenceStartRow = 6 + minimumRows + 2;
  worksheet.mergeCells(`A${evidenceStartRow}:N${evidenceStartRow}`);
  worksheet.getCell(`A${evidenceStartRow}`).value = "ENLACE DE EVIDENCIA VISUAL";
  worksheet.getCell(`A${evidenceStartRow}`).font = { bold: true, size: 11 };
  worksheet.getCell(`A${evidenceStartRow}`).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "EDEDED" }
  };
  applyCentered(worksheet.getCell(`A${evidenceStartRow}`));
  applyBorder(worksheet.getCell(`A${evidenceStartRow}`));

  order.detalle.forEach((detail, index) => {
    const rowNumber = evidenceStartRow + 1 + index;

    worksheet.mergeCells(`B${rowNumber}:N${rowNumber}`);
    worksheet.getCell(`A${rowNumber}`).value = index + 1;

    if (detail?.url_imagen_referencia) {
      worksheet.getCell(`B${rowNumber}`).value = {
        text: detail.url_imagen_referencia,
        hyperlink: detail.url_imagen_referencia
      };
      worksheet.getCell(`B${rowNumber}`).font = {
        color: { argb: "0563C1" },
        underline: true
      };
    } else {
      worksheet.getCell(`B${rowNumber}`).value = "Sin evidencia adjunta";
    }

    ["A", "B"].forEach((column) => {
      const cell = worksheet.getCell(`${column}${rowNumber}`);
      cell.alignment = {
        vertical: "middle",
        horizontal: column === "B" ? "left" : "center",
        wrapText: true
      };
      applyBorder(cell);
    });
  });

  worksheet.pageSetup = {
    paperSize: 9,
    orientation: "portrait",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 1,
    margins: {
      left: 0.2,
      right: 0.2,
      top: 0.2,
      bottom: 0.2,
      header: 0,
      footer: 0
    }
  };

  return workbook;
};
