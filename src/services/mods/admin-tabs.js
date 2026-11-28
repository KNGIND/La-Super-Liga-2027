/* PESTAÑAS DEL PANEL DE ADMIN QUE REGISTRAN LOS PROYECTOS DEL CREADOR
   Un proyecto puede agregar su propia sección al menú del panel (solo la ven los admin):
       const el = api.adminTab({ label: 'Navegación', icon: 'smartphone', group: 'Personalizar' });
       el.innerHTML = '<p>Mi pantalla de ajustes</p>';
   El panel (features/admin/index.js) lista estas pestañas y mete `el` adentro cuando se abre.
   Se quitan solas cuando el proyecto se apaga. */
import { bus } from '../../core/events.js';

const tabs = new Map(); // id → { id, label, icon, group, el, onShow, owner }

export const modAdminTabs = () => [...tabs.values()];
export const modAdminTab = (id) => tabs.get(id);

/** Registra una pestaña. Devuelve la función que la quita. */
export function registerAdminTab(tab) {
    tabs.set(tab.id, tab);
    bus.emit('admin-tabs', undefined);
    return () => {
        if (tabs.get(tab.id) !== tab) return;
        tabs.delete(tab.id);
        bus.emit('admin-tabs', undefined);
    };
}
