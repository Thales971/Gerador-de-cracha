import { useState, useRef, useEffect } from 'react';
import styles from './GeradorCracha.module.css';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

function GeradorCracha() {
    const [nome, setNome] = useState('');
    const [cargo, setCargo] = useState('');
    const [fotoUrl, setFotoUrl] = useState(null);
    const [qrPreview, setQrPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const crachaRef = useRef(null);

    useEffect(() => {
        const text = `${nome || ''}${cargo ? ` - ${cargo}` : ''}`.trim() || 'Visitante';
        let mounted = true;
        QRCode.toDataURL(text, { margin: 1, width: 200 })
            .then((url) => {
                if (mounted) setQrPreview(url);
            })
            .catch((err) => console.error('QR error', err));
        return () => {
            mounted = false;
        };
    }, [nome, cargo]);

    function handleFileChange(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) {
            setFotoUrl(null);
            return;
        }
        const url = URL.createObjectURL(file);
        setFotoUrl(url);
    }

    useEffect(() => {
        return () => {
            if (fotoUrl) URL.revokeObjectURL(fotoUrl);
        };
    }, [fotoUrl]);

    async function handleDownloadPNG() {
        if (!crachaRef.current) return;
        setLoading(true);
        try {
            const canvas = await html2canvas(crachaRef.current, { scale: 2, useCORS: true });
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = `${(nome || 'cracha').replace(/\s+/g, '_')}.png`;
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
            const qrText = `${nome || ''} - ${cargo || ''}`.trim() || 'Visitante';
            const qrDataUrl = await QRCode.toDataURL(qrText);

            const doc = new jsPDF({ unit: 'mm', format: 'a4' });
            const pageWidth = doc.internal.pageSize.getWidth();
            const imgWidth = 90; // mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            const x = (pageWidth - imgWidth) / 2;
            const y = 20;
            doc.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);

            const qrSize = 30; // mm
            const qrX = pageWidth - qrSize - 20;
            const qrY = y + imgHeight + 10;
            doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

            doc.save(`${(nome || 'cracha').replace(/\s+/g, '_')}.pdf`);
        } catch (err) {
            console.error(err);
            alert('Erro ao gerar PDF');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={styles.painel}>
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

                <label>Foto (opcional):</label>
                <input type='file' accept='image/*' onChange={handleFileChange} />

                <button
                    type='button'
                    onClick={() => {
                        setNome('');
                        setCargo('');
                        setFotoUrl(null);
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

            <div className={styles.areaCracha}>
                <div className={styles.cracha} ref={crachaRef}>
                    <div className={styles.topo}>
                        <div className={styles.furo}></div>
                        <p>EVENTO TECH 2026</p>
                    </div>

                    <div className={styles.corpo}>
                        {fotoUrl ? <img src={fotoUrl} alt='foto' className={styles.foto} /> : null}
                        <h1 className={styles.nomeExibido}>{nome || 'SEU NOME AQUI'}</h1>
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

                    {qrPreview ? (
                        <img src={qrPreview} alt='qr' className={styles.qrPreview} />
                    ) : null}
                </div>
            </div>
        </div>
    );
}

export default GeradorCracha;
