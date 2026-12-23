'use strict';
{
  /* Nomad Poker's coin-table shuffle, protocol nomad-poker/shuffle/v1.
     1. Commit: SHA-256(domain + seed) is published before the deal.
     2. Shuffle: SHA-256(seed + counter) gives a stream of random numbers for Fisher-Yates.
     3. Reveal: with the seed, anyone can rebuild the deck and compare the cards. */
  const $ = id => document.getElementById(id);
  const DOMAIN = new TextEncoder().encode('nomad-poker/shuffle/v1');
  const SEATS = 6, ME = 0;
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  const sha = async (...parts) => new Uint8Array(await crypto.subtle.digest('SHA-256', await new Blob(parts).arrayBuffer()));
  const commitTo = seed => sha(DOMAIN, seed).then(hex);

  const stream = seed => {
    let counter = 0, block = null, used = 32;
    const u32 = async () => {
      if (used === 32) {
        const n = new Uint8Array(4);
        new DataView(n.buffer).setUint32(0, counter++, true);
        block = await sha(seed, n); used = 0;
      }
      const v = new DataView(block.buffer).getUint32(used, true);
      used += 4;
      return v;
    };
    // Values past the last whole multiple of max are thrown away, which removes modulo bias.
    return async max => {
      const limit = Math.floor(2 ** 32 / max) * max;
      for (;;) { const v = await u32(); if (v < limit) return v % max; }
    };
  };

  const shuffled = async seed => {
    const deck = Array.from({length: 52}, (_, i) => i), below = stream(seed);
    for (let i = 51; i > 0; i--) {
      const j = await below(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  };

  // Two cards per seat, then a burn before the flop, the turn and the river.
  const mine = deck => [deck[2 * ME], deck[2 * ME + 1]];
  const community = deck => [1, 2, 3, 5, 7].map(n => deck[2 * SEATS + n]);

  const RANK = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const SUIT = ['clubs', 'diamonds', 'hearts', 'spades'];
  const SHAPE = [
    'M12 2a5 5 0 0 0-4.600 7A5 5 0 1 0 11 16l-2 6h6l-2-6a5 5 0 1 0 3.600-7A5 5 0 0 0 12 2z',
    'M12 1l8 11-8 11L4 12z',
    'M12 22C5 16 2 12.500 2 8.500A5.500 5.500 0 0 1 12 5.500a5.500 5.500 0 0 1 10 3c0 4-3 7.500-10 13.500z',
    'M12 1c5 5 9 8 9 12a4.800 4.800 0 0 1-8 3.500L15 23H9l2-6.500A4.800 4.800 0 0 1 3 13c0-4 4-7 9-12z',
  ];
  const suit = c => Math.floor(c / 13), name = c => `${RANK[c % 13]} of ${SUIT[suit(c)]}`;
  const show = (el, cards, label, bad) => {
    el.innerHTML = cards.map((c, i) => `<span class="${suit(c) === 1 || suit(c) === 2 ? 'red' : ''}${i === bad ? ' bad' : ''}">${RANK[c % 13]}<svg viewBox="0 0 24 24"><path d="${SHAPE[suit(c)]}"/></svg></span>`).join('');
    el.setAttribute('aria-label', `${label}: ${cards.map(name).join(', ')}`);
  };

  let hand = null;
  const paint = bad => { show($('hand'), hand.hole, 'Your hand'); show($('board'), hand.board, 'Board', bad); };

  const deal = async () => {
    const seed = crypto.getRandomValues(new Uint8Array(32)), commit = await commitTo(seed), deck = await shuffled(seed);
    hand = {seed, commit, hole: mine(deck), board: community(deck), spare: deck[51]};
    $('commit').textContent = commit;
    $('seed').textContent = 'Hidden until the hand ends';
    $('verdict').textContent = 'Your cards are dealt. Check the deck, or swap a card first and try to cheat.';
    $('check').disabled = $('swap').disabled = false;
    paint();
  };

  const swap = () => {
    hand.board[4] = hand.spare;
    $('swap').disabled = true;
    $('verdict').textContent = `The last board card is now the ${name(hand.spare)}. See if the check notices.`;
    paint();
  };

  const check = async () => {
    const h = hand;
    $('check').disabled = $('swap').disabled = true;
    const honest = await commitTo(h.seed) === h.commit, deck = await shuffled(h.seed);
    const hole = mine(deck), board = community(deck);
    const bad = h.board.findIndex((c, i) => c !== board[i]);
    if (h !== hand) return;
    $('seed').textContent = hex(h.seed);
    $('verdict').textContent = !honest ? 'Failed. The seed does not match the fingerprint.'
      : bad >= 0 ? `Caught. Board card ${bad + 1} should be the ${name(board[bad])}. The swapped card is not the one this deck deals.`
      : h.hole.every((c, i) => c === hole[i]) ? 'Passed. The seed matches the fingerprint, and all 7 cards you saw come from that deck in dealing order.'
      : 'Failed. Your cards are not the ones this deck deals.';
    paint(bad);
  };

  // crypto.subtle needs https or localhost.
  if (self.crypto?.subtle) {
    $('deal').addEventListener('click', deal);
    $('swap').addEventListener('click', swap);
    $('check').addEventListener('click', check);
    deal();
  } else $('table').hidden = true;
}
