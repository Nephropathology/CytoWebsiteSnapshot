import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { PANELS, gallery } from '../realdata.js';

/* Shared panel-selection logic for the 3 distinct panels layouts (A instrument /
   B spectrum / C cinematic). They share STATE + DATA; each renders it differently. */
export const CH = [{ k: 1, t: '660 nm' }, { k: 2, t: '850 nm' }, { k: 3, t: 'Both' }];
// "Fixed output" → "Single fixed setting": wattage/brightness language must never imply a
// measured light OUTPUT (the W figures are electrical input; irradiance is the output claim).
export const controlsText = (m) => (!m.timer && !m.wavelength && !m.dimmer) ? 'Single fixed setting'
  : ['Timer', m.wavelength && 'wavelength selector', m.dimmer && 'dimmer'].filter(Boolean).join(' + ');

export default function usePanelState() {
  const qid = new URLSearchParams(useLocation().search).get('m');
  const [id, setId] = useState(PANELS.some((m) => m.id === qid) ? qid : 'one-plus');
  const [wl, setWl] = useState(3);
  const [dim, setDim] = useState('100');
  const [img, setImg] = useState(0);
  useEffect(() => { if (PANELS.some((m) => m.id === qid)) setId(qid); }, [qid]);
  useEffect(() => { setImg(0); if (!PANELS.find((x) => x.id === id)?.wavelength) setWl(3); if (id !== 'one-plus') setDim('100'); }, [id]);
  const m = PANELS.find((x) => x.id === id), photos = gallery(id);
  const opts = useMemo(() => ({ model: id, wl, dimmer: dim }), [id, wl, dim]);
  return { id, setId, wl, setWl, dim, setDim, img, setImg, m, photos, opts };
}
