// SISMAC - Mapa OpenLayers 8.x
// Baseado em: https://geocamacari.github.io/equipamentos_urbanos/

console.log('🗺️ Iniciando SISMAC Map...');

document.addEventListener('DOMContentLoaded', function() {
    console.log('✓ DOM carregado');

    const mapElement = document.getElementById('map');
    if (!mapElement) {
        console.error('✗ Elemento #map não encontrado');
        return;
    }

    console.log('✓ Elemento #map encontrado');

    try {
        // Criar mapa com sintaxe OpenLayers 8.x
        const map = new ol.Map({
            target: 'map',
            layers: [
                new ol.layer.Tile({
                    source: new ol.source.OSM()
                })
            ],
            view: new ol.View({
                center: ol.proj.fromLonLat([-38.324, -12.7]), // Camaçari, BA
                zoom: 12
            })
        });

        console.log('✓ Mapa criado com sucesso!');

        // Forçar renderização
        setTimeout(() => {
            map.updateSize();
            console.log('✓ Tamanho atualizado');
        }, 100);

        // Popup
        const popupElement = document.getElementById('popup');
        const popupCloser = document.getElementById('popup-closer');
        const popupContent = document.getElementById('popup-content');

        if (popupElement && popupCloser && popupContent) {
            const overlay = new ol.Overlay({
                element: popupElement,
                autoPan: {
                    animation: {
                        duration: 250
                    }
                }
            });

            map.addOverlay(overlay);

            // Fechar popup
            popupCloser.onclick = function() {
                overlay.setPosition(undefined);
                popupCloser.blur();
                return false;
            };

            console.log('✓ Popup configurado');
        }

        // Expor globalmente
        window.sismacMap = map;
        console.log('✓ Mapa disponível em window.sismacMap');

    } catch (error) {
        console.error('✗ Erro ao criar mapa:', error);
    }
});
