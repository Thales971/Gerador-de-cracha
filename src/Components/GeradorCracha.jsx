import { useState, useRef } from 'react';
import styles from './GeradorCracha.module.css';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

function GeradorCracha() {
    // 1. Criando os estados para os campos do formulário
    const [nome, setNome] = useState('');
    const [cargo, setCargo] = useState('');
    const [loading, setLoading] = useState(false);
    const crachaRef = useRef(null);

    async function handleDownloadPNG() {
        if (!crachaRef.current) return;
        setLoading(true);
        try {
            const canvas = await html2canvas(crachaRef.current, { scale: 2, useCORS: true });
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = `${nome || 'cracha'}.png`;
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error(err);
            alert('Erro ao gerar PNG');
        } finally {
            setLoading(false);
        }
    }

    async function handleExportPDF() {
        if (!crachaRef.current) return;
        setLoading(true);
        try {
            const canvas = await html2canvas(crachaRef.current, { scale: 2, useCORS: true });
            const imgData = canvas.toDataURL('image/png');

            // gerar QR com nome e cargo
            const qrText = `${nome || ''} - ${cargo || ''}`;
            const qrDataUrl = await QRCode.toDataURL(qrText || 'Visitante');

            const doc = new jsPDF({ unit: 'mm', format: 'a4' });
            const pageWidth = doc.internal.pageSize.getWidth();

            // ajustar imagem do crachá no PDF (largura fixa em mm)
            const imgWidth = 90; // mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            const x = (pageWidth - imgWidth) / 2;
            const y = 20;
            doc.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);

            // colocar QR abaixo/à direita
            const qrSize = 30; // mm
            const qrX = pageWidth - qrSize - 20;
            const qrY = y + imgHeight + 10;
            doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

            doc.save(`${nome || 'crachá'}.pdf`);
        } catch (err) {
            console.error(err);
            alert('Erro ao gerar PDF');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={styles.painel}>
            {/* Lado Esquerdo: Formulário */}
            <div className={styles.formulario}>
                <h2>Configurações</h2>

                <label>Nome do Visitante:</label>
                <input
                    type='text'
                    placeholder='Ex: Ana Souza'
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                />

                <label>Cargo/Empresa:</label>
                <input
                    type='text'
                    placeholder='Ex: Desenvolvedora'
                    value={cargo}
                    onChange={(e) => setCargo(e.target.value)}
                />

                {/* Botão que zera os estados e limpa os campos */}
                <button
                    type='button'
                    onClick={() => {
                        setNome('');
                        setCargo('');
                    }}>
                    Limpar Tudo
                </button>

                <button type='button' onClick={handleDownloadPNG} disabled={loading}>
                    {loading ? 'Gerando...' : 'Baixar PNG'}
                </button>

                <button type='button' onClick={handleExportPDF} disabled={loading}>
                    {loading ? 'Gerando...' : 'Exportar PDF + QR'}
                </button>
            </div>

            {/* Lado Direito: O Crachá Físico */}
            <div className={styles.areaCracha}>
                <div className={styles.cracha} ref={crachaRef}>
                    <div className={styles.topo}>
                        <div className={styles.furo}></div>
                        <p>EVENTO TECH 2026</p>
                    </div>

                    <div className={styles.corpo}>
                        {/* O nome digitado aparece aqui na hora! */}
                        <h1 className={styles.nomeExibido}>{nome || 'SEU NOME AQUI'}</h1>

                        {/* O cargo digitado aparece aqui na hora! */}
                        <p className={styles.cargoExibido}>{cargo || 'Cargo ou Empresa'}</p>
                    </div>

                    <div
                        className={styles.rodape}
                        style={{
                            backgroundColor:
                                cargo.trim().toLowerCase() === 'diretor' ? '#d4af37' : undefined,
                        }}>
                        <span>VISITANTE</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GeradorCracha;
