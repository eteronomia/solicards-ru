 
export default async function replay({file, words}, number, watch) {
  const {moves} = (await (await fetch(file)).json()).deals.find(hand => hand.number === number);
  const $ = id => document.getElementById(id), message = $('hint-message');
  const fill = (text, ...values) => values.reduce((line, value) => line.replace('{}', value), text);
  let at = 0, clock = 0;
   
  const asleep = ['day','opt','undo','use-joker','hint'].map($).filter(e => e && !e.hidden);
  const own = [['toggle',words.pause,() => clock ? pause() : resume()],['step',words.step,() => { pause(); advance(); }],['play',words.play,() => table.leave()]].map(([id,text,act]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'replay-' + id;
    button.textContent = text;
    button.onclick = act;
    return button;
  });
  const [toggle, step] = own;
  const unseen = () => { if (document.hidden && clock) pause(); };
  const table = watch(() => {
    clearTimeout(clock);
    document.removeEventListener('visibilitychange',unseen);
    message.removeAttribute('aria-live');
    for (const button of own) button.remove();
    for (const e of asleep) e.hidden = false;
  });
  if (!table) return;  
  for (const e of asleep) e.hidden = true;
  $('new').before(...own);
  document.addEventListener('visibilitychange',unseen);
  function pause() {
    clearTimeout(clock);
    clock = 0;
    toggle.textContent = words.go;
    message.ariaLive = 'polite';
  }
  function resume() {
    toggle.textContent = words.pause;
    message.ariaLive = 'off';  
    clock = setTimeout(advance,1250);
  }
  function next() {
    table.show(moves[at]);
    table.say(fill(words.at,at + 1,moves.length),true,true);
  }
  function advance() {
    table.play(moves[at++]);
    if (at < moves.length) {
      next();
      if (clock) resume();
      return;
    }
    pause();
    toggle.hidden = step.hidden = true;
    table.say(fill(words.done,moves.length),true,true);
  }
  next();
  if (document.hidden) pause(); else resume();
}
