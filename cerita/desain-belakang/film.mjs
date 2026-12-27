import {lembar} from '../desain/lembar.mjs';import * as R from '../desain/rupa.mjs';
export default lembar('desain-belakang',R.TAHAP.map((t,i)=>({...t,arah:[75,-70,100,-95,165][i]})),{jarak:2.9});
