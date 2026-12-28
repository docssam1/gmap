import {fieldPool} from './fields_bank.js?v=intro1';
import {fieldsById,fieldData} from './fields_lessons.js?v=real72';
import * as core from './basic-sheet-core.js';
export * from './basic-sheet-core.js';
const data={fieldPool,fieldData};
export const makeSheet=(rows,config,used)=>core.makeSheet(rows,config,used,data);
export const candidates=(row,level,used,blocked,strict)=>core.candidates(row,level,used,blocked,strict,data);
export const sourceItem=row=>core.sourceItem(row,data);
export const restore=file=>core.restore(file,fieldsById);
