import { create } from 'zustand';
import api from '../api/axios';
import { monedaDesde } from '../lib/moneda';

// Configuración global del negocio (moneda, impuesto). Se carga una vez tras el
// login y se recarga al guardar Configuración.
const useConfigStore = create((set) => ({
    ...monedaDesde({}),
    cargada: false,
    cargar: async () => {
        try {
            const r = await api.get('/configuracion');
            set({ ...monedaDesde(r.data.configuracion || {}), cargada: true });
        } catch {
            set({ ...monedaDesde({}), cargada: true });
        }
    },
}));

// Lectura síncrona para usar dentro de JSX sin hooks: la app no pinta páginas
// hasta que la configuración está cargada (ver MainLayout).
export const sym = () => useConfigStore.getState().simbolo;
export const taxPct = () => useConfigStore.getState().pct;
export const taxName = () => useConfigStore.getState().impuesto;

export default useConfigStore;
