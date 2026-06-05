document.addEventListener('DOMContentLoaded', () => {
    
    const bgImg = document.getElementById('bg-img');
    const exportContainer = document.getElementById('export-container');
    const previewWrapper = document.getElementById('preview-wrapper');

    const blocks = {
        main: { container: document.getElementById('text-main'), span: document.querySelector('#text-main span') },
        sub: { container: document.getElementById('text-sub'), span: document.querySelector('#text-sub span') },
        area: { container: document.getElementById('text-area'), span: document.querySelector('#text-area span') },
        date: { container: document.getElementById('text-date'), span: document.querySelector('#text-date span') }
    };

    const inputs = {
        main: document.getElementById('input-main-name'),
        sub: document.getElementById('input-sub-name'),
        area: document.getElementById('input-area'),
        date: document.getElementById('input-date')
    };

    const btnDownload = document.getElementById('btn-download');

    if (typeof templateB64 !== 'undefined') {
        bgImg.src = templateB64;
    }

    bgImg.onload = () => {
        const natWidth = bgImg.naturalWidth;
        const natHeight = bgImg.naturalHeight;

        exportContainer.style.width = `${natWidth}px`;
        exportContainer.style.height = `${natHeight}px`;

        applyScale();
        updatePreview();
    };

    function applyScale() {
        const natWidth = bgImg.naturalWidth;
        const natHeight = bgImg.naturalHeight;
        if (!natWidth) return;

        const parentSection = document.querySelector('.preview-section');
        const maxAvailableWidth = parentSection.clientWidth - 48; 
        
        let scale = maxAvailableWidth / natWidth;
        
        const maxAvailableHeight = window.innerHeight * 0.5; 
        if (natHeight * scale > maxAvailableHeight) {
            scale = maxAvailableHeight / natHeight;
        }

        exportContainer.style.transform = `scale(${scale})`;

        previewWrapper.style.width = `${natWidth * scale}px`;
        previewWrapper.style.height = `${natHeight * scale}px`;
    }

    function updatePreview() {
        ['main', 'sub', 'area', 'date'].forEach(key => {
            const val = inputs[key].value;
            const posX = document.getElementById(`pos-x-${key}`).value;
            const posY = document.getElementById(`pos-y-${key}`).value;
            const size = document.getElementById(`size-${key}`).value;
            const color = document.getElementById(`color-${key}`).value;
            const bg = document.getElementById(`bg-${key}`).value;

            blocks[key].span.innerText = val;
            
            blocks[key].container.style.left = `${posX}%`;
            blocks[key].container.style.top = `${posY}%`;

            blocks[key].span.style.fontSize = `${size}px`;
            blocks[key].span.style.color = color;
            
            // El color borrador siempre se aplica al contenedor DIV general
            blocks[key].container.style.backgroundColor = bg;
            
            if (key === 'area') {
                blocks[key].span.style.fontWeight = '700'; 
                // El resaltado amarillo solo va al span (texto)
                const hlArea = document.getElementById('hl-area').value;
                blocks[key].span.style.backgroundColor = hlArea;
            } else if (key === 'date') {
                blocks[key].span.style.fontWeight = '700'; 
                blocks[key].span.style.backgroundColor = 'transparent';
            } else {
                blocks[key].span.style.fontWeight = '700'; 
                blocks[key].span.style.backgroundColor = 'transparent';
            }
        });
    }

    document.getElementById('data-form').addEventListener('input', updatePreview);

    btnDownload.addEventListener('click', () => {
        updatePreview();
        btnDownload.innerText = "Generando imagen...";
        btnDownload.disabled = true;

        const originalTransform = exportContainer.style.transform;
        const originalPos = exportContainer.style.position;
        
        exportContainer.style.transform = 'scale(1)'; 
        exportContainer.style.position = 'relative'; 
        
        setTimeout(() => {
            html2canvas(exportContainer, {
                scale: 1, 
                useCORS: true,
                allowTaint: true,
                backgroundColor: null,
                logging: false
            }).then(canvas => {
                exportContainer.style.transform = originalTransform;
                exportContainer.style.position = originalPos;
                
                const link = document.createElement('a');
                const sanitizedDate = inputs.date.value.replace(/\n/g, '_').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
                link.download = `Asignacion_Limpieza_${sanitizedDate}.jpg`;
                link.href = canvas.toDataURL('image/jpeg', 1.0);
                link.click();
                
                btnDownload.innerText = "Generar y Descargar Imagen";
                btnDownload.disabled = false;
            }).catch(err => {
                console.error("Error:", err);
                exportContainer.style.transform = originalTransform;
                exportContainer.style.position = originalPos;
                btnDownload.innerText = "Generar y Descargar Imagen";
                btnDownload.disabled = false;
            });
        }, 100);
    });

    setTimeout(updatePreview, 100);
    window.addEventListener('resize', applyScale);
});
