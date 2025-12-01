import { useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

function VistaPrevia({ documento }) {
  const documentoRef = useRef(null);

  const formatearFecha = (fecha) => {
    const [year, month, day] = fecha.split('-');
    return `${day}/${month}/${year}`;
  };

  const generarPDF = async () => {
    const elemento = documentoRef.current;
    if (!elemento) return;

    try {
      const canvas = await html2canvas(elemento, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'letter');

      const imgWidth = 216;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

      const tipoDoc = documento.tipo === 'cotizacion' ? 'COTIZACION' : 'CUENTA_DE_COBRO';
      const nombreArchivo = `${tipoDoc}_${documento.numero_formateado}_${documento.entidad.nombre.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;

      pdf.save(nombreArchivo);
    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Error al generar el PDF. Por favor intenta de nuevo.');
    }
  };

  const tipoDocumento = documento.tipo === 'cotizacion' ? 'COTIZACIÓN' : 'CUENTA DE COBRO';

  const enviarPorCorreo = () => {
    const tipoTexto = documento.tipo === 'cotizacion' ? 'cotización' : 'cuenta de cobro';
    const tipoAsunto = documento.tipo === 'cotizacion' ? 'COTIZACIÓN' : 'CUENTA DE COBRO';

    const asunto = `${tipoAsunto} - ${documento.numero_formateado} - RUBER ORTIZ`;

    const cuerpo = `Excelente día, espero se encuentre bien.

A continuación envío la ${tipoTexto} número ${documento.numero_formateado} por el concepto de ${documento.concepto.toLowerCase()}.

Quedo atento a cualquier solicitud o novedad.

Gracias.

Ruber Ortiz
CC: ${documento.beneficiario_cedula}`;

    // Abrir Outlook Web con el correo pre-llenado
    const outlookUrl = `https://outlook.live.com/mail/0/deeplink/compose?to=&subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

    window.open(outlookUrl, '_blank');
  };

  return (
    <div>
      <div className="btn-group" style={{ marginBottom: '20px', justifyContent: 'center' }}>
        <button className="btn btn-success" onClick={generarPDF}>
          Descargar PDF
        </button>
        <button className="btn btn-primary" onClick={enviarPorCorreo} style={{ marginLeft: '10px' }}>
          ✉️ Enviar por Outlook
        </button>
      </div>

      <div className="pdf-preview" ref={documentoRef}>
        {/* Encabezado */}
        <div className="header-doc">
          <div className="titulo">{tipoDocumento}</div>
          <div className="titulo">{documento.numero_formateado}</div>
        </div>

        {/* Subtítulo - Orden de Compra */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <strong>ORDEN DE COMPRA</strong>
          {documento.orden_compra && <span style={{ marginLeft: '20px' }}>{documento.orden_compra}</span>}
        </div>

        {/* Información de la empresa */}
        <div className="empresa-info">
          <div className="empresa-nombre">{documento.entidad.nombre}</div>
          <div className="nit-info">
            <strong>NIT</strong> {documento.entidad.nit}
          </div>
        </div>

        {/* Debe a */}
        <div className="debe-a">
          <div>DEBE A</div>
          <div><strong>{documento.beneficiario_nombre}</strong></div>
        </div>

        {/* Suma total */}
        <div className="suma-total">
          <div>LA SUMA TOTAL DE</div>
          <div className="valor-linea">
            <span><strong>$</strong></span>
            <span>{documento.valor_formateado}</span>
            <span>{documento.valor_letras}</span>
          </div>
        </div>

        {/* Por concepto de */}
        <div className="concepto-section">
          <div>POR CONCEPTO DE</div>
          <div className="concepto-texto">
            {documento.concepto}
          </div>
        </div>

        {/* Firma */}
        <div className="firma-section">
          <div className="firma-nombre">{documento.beneficiario_nombre}</div>
          <div className="firma-linea">
            <img src="/firma.png" alt="Firma" style={{ height: '60px', marginBottom: '10px' }} />
          </div>
          <div className="cedula">CC: {documento.beneficiario_cedula}</div>
          <div className="fecha">{formatearFecha(documento.fecha)}</div>
        </div>
      </div>

      <style>{`
        @media print {
          .btn-group { display: none !important; }
          .pdf-preview {
            box-shadow: none !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}

export default VistaPrevia;
