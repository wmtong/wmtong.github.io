/* A Game Boy Advance slot for a game file from the visitor's own device. No games are included, and files never leave the browser. */
import { frame } from './frame.js';
export const title = 'Game Boy';
export default host => frame(host, './cartridge.html', 'Game Boy Advance player');
