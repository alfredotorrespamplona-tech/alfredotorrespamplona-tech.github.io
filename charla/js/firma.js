// v92: quién hizo la app. Va al pie de la portada, de Ajustes y de la bienvenida.
import { h } from './ui.js';

export const AUTOR = 'Leonardo Torres';
export const firma = () => h('p.firma', {}, 'Desarrollado por: ', h('b', {}, AUTOR));
