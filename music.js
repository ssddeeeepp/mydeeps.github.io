// Background music: starts with "Open Card" (browsers block sound before a tap).
(() => {
  const audio = new Audio('music.mp3');
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0.7;

  const btn = document.getElementById('musicBtn');
  const label = btn.querySelector('span');

  // Keep the button label in step with what is really playing.
  const sync = () => {
    label.textContent = audio.paused ? 'Music off' : 'Music on';
    btn.setAttribute('aria-pressed', !audio.paused);
  };
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);

  const play = () => audio.play().catch(sync);
  btn.addEventListener('click', () => (audio.paused ? play() : audio.pause()));
  document.getElementById('openGiftBtn').addEventListener('click', play);
})();
