import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./App.css";

const TEAMS = [
  { name: "Chillara Kickers", logo: "/team/1.png" },
  { name: "Street Tigers", logo: "/team/2.png" },
  { name: "Thattukada United", logo: "/team/4.png" },
  { name: "Nadan Strickers", logo: "/team/3.png" }
];

const STARTING_BALANCE = 3000;
const INCREMENT = 50;

const SAMPLE_PLAYERS = [
  { id: 1, name: "Muhammed Nabeel", position: "Defender", basePrice: 100, img: "cards/nabeel.jpeg" },
  { id: 2, name: "Moideen fahad", position: "Defender", basePrice: 100, img: "cards/moideen.jpeg" },
  { id: 3, name: "adhil ek", position: "Striker / Midfielder", basePrice: 100, img: "cards/adhil EK.jpeg" },
  { id: 4, name: "Ajal", position: "Striker / Midfielder", basePrice: 100, img: "cards/ajal.jpeg" },
  { id: 5, name: "Rinshad", position: "Defender", basePrice: 100, img: "cards/rinshad.jpeg" },
  { id: 6, name: "muhammed yasar", position: "Defender", basePrice: 100, img: "cards/yasar.jpeg" },
  { id: 7, name: "Anshif", position: "Striker / Midfielder", basePrice: 100, img: "cards/anshif.jpeg" },
  { id: 8, name: "sinan", position: "Striker / Midfielder", basePrice: 100, img: "cards/sinan.jpeg" },
  { id: 9, name: "dilshad", position: "Defender", basePrice: 100, img: "cards/dilshad.jpeg" },
  { id: 10, name: "Arshad", position: "Striker / Midfielder", basePrice: 100, img: "cards/arshad.jpeg" },
  { id: 12, name: "Muhammed Shibil", position: "Striker / Midfielder", basePrice: 100, img: "cards/shibil.jpeg" },
  { id: 13, name: "Adhil", position: "Defender", basePrice: 100, img: "cards/adhil.jpeg" },
  { id: 14, name: "Muhammed Nafih", position: "Defender", basePrice: 100, img: "cards/nafih.jpeg" },
  { id: 15, name: "ridhan km", position: "Striker / Midfielder", basePrice: 100, img: "cards/ridhan.jpeg" },
  { id: 16, name: "Shamil", position: "Defender", basePrice: 100, img: "cards/shamil.jpeg" },
  { id: 17, name: "jasil", position: "Striker / Midfielder", basePrice: 100, img: "cards/jasil.jpeg" },
  { id: 18, name: "Mohammed Shibili M", position: "Defender", basePrice: 100, img: "cards/shibil M.jpeg" },
  { id: 19, name: "Jifu jifrin", position: "Striker / Midfielder", basePrice: 100, img: "cards/jifrin.jpeg" },
  { id: 20, name: "Sharath sree", position: "Striker / Midfielder", basePrice: 100, img: "cards/sharath.jpeg" },
  { id: 22, name: "Muhammed Sinan A", position: "Goal Keeper", basePrice: 100, img: "cards/sinan_goal.jpeg" },
  { id: 24, name: "Fibin", position: "Striker / Midfielder", basePrice: 100, img: "cards/fibin.jpeg" },
  { id: 25, name: "Anandhu", position: "Striker / Midfielder", basePrice: 100, img: "cards/anandu.jpeg" },
  { id: 26, name: "ansil", position: "Defender", basePrice: 100, img: "cards/ansil.jpeg" },
  { id: 27, name: "Anjad kt", position: "Striker / Midfielder", basePrice: 100, img: "cards/anjad.jpeg" },
  { id: 28, name: "Althaf", position: "Striker / Midfielder", basePrice: 100, img: "cards/althaf.jpeg" }
];

function playWinTone() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    const notes = [880, 1100, 1320];
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.value = 0.0001;
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.12, now + i * 0.05 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.22);
      o.stop(now + i * 0.05 + 0.25);
    });
  } catch { }
}

export default function App() {
  const [teams, setTeams] = useState(
    TEAMS.map((t) => ({
      name: t.name,
      balance: STARTING_BALANCE,
      logo: t.logo,
      selected: []
    }))
  );

  const [players] = useState(SAMPLE_PLAYERS);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [pledges, setPledges] = useState(() => teams.map(() => 0));
  const [highestBid, setHighestBid] = useState(players[0].basePrice - INCREMENT);
  const [highestBidder, setHighestBidder] = useState(null);
  const [biddingLocked, setBiddingLocked] = useState(false);
  const [timer, setTimer] = useState(null);
  const [showWinPopup, setShowWinPopup] = useState(false);
  const [winInfo, setWinInfo] = useState(null);

  // RESET when new player shows
  useEffect(() => {
    if (playerIndex < players.length) {
      const base = players[playerIndex].basePrice - INCREMENT;
      setHighestBid(base);
      setHighestBidder(null);
      setPledges(teams.map(() => 0));
      setTimer(null);
    }
  }, [playerIndex]);

  const nextBidAmount = () => highestBid + INCREMENT;
  const canTeamBid = (idx) =>
    playerIndex < players.length && teams[idx].balance >= nextBidAmount();

  function handleBid(teamIdx) {
    if (biddingLocked || !canTeamBid(teamIdx)) return;

    const amt = nextBidAmount();
    setPledges((prev) => {
      const x = [...prev];
      x[teamIdx] = amt;
      return x;
    });
    setHighestBid(amt);
    setHighestBidder(teamIdx);
    setTimer(20); // Start timer on first bid
  }

  function finalizeRound() {
    if (biddingLocked) return;

    setBiddingLocked(true);
    const winnerIdx = highestBidder;
    const amount = highestBid;

    if (winnerIdx === null) {
      setTimeout(() => moveToNext(null, 0), 600);
    } else {
      setShowWinPopup(true);
      setWinInfo({ teamIdx: winnerIdx, amount, player: players[playerIndex] });
      playWinTone();

      setTimeout(() => {
        setShowWinPopup(false);
        moveToNext(winnerIdx, amount);
      }, 1600);
    }
  }

  function moveToNext(winnerIdx, amount) {
    if (winnerIdx !== null) {
      setTeams((prev) =>
        prev.map((t, i) =>
          i === winnerIdx
            ? {
              ...t,
              balance: t.balance - amount,
              selected: [...t.selected, players[playerIndex]]
            }
            : t
        )
      );
    }

    const next = playerIndex + 1;
    setPlayerIndex(next);
    setHighestBid(0);
    setHighestBidder(null);
    setPledges(teams.map(() => 0));
    setBiddingLocked(false);
    setTimer(null);
  }

  // Auto timer countdown
  useEffect(() => {
    if (timer === null || biddingLocked || timer <= 0) return;

    const id = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(id);
          finalizeRound();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timer, biddingLocked]);

  // Allow scroll only on final
  useEffect(() => {
    const finished = playerIndex >= players.length;
    document.documentElement.style.overflow = finished ? "auto" : "hidden";
    document.body.style.overflow = finished ? "auto" : "hidden";
  }, [playerIndex]);

  // SAVE final auction
  useEffect(() => {
    if (playerIndex >= players.length) {
      localStorage.setItem("previousAuction", JSON.stringify(teams));
    }
  }, [playerIndex, teams]);

  const loadPreviousAuction = () => {
    const saved = localStorage.getItem("previousAuction");
    if (saved) {
      setTeams(JSON.parse(saved));
      setPlayerIndex(players.length); // Go to final screen
    }

  };

  // FINAL SCREEN
  if (playerIndex >= players.length) {
    return (
      <div className="app-root final">



        <div className="final-wrap">
          <h1 className="final-title">Auction Complete</h1>
          <button className="prev-auction-btn" onClick={loadPreviousAuction}>
            Load Previous Auction
          </button>
          <div className="teams-final-row">
            {teams.map((t, i) => (
              <div className="team-final-card" key={i}>
                <img src={t.logo} className="team-logo-large" />
                <div className="team-final-name">{t.name}</div>
                <div className="team-final-balance">₹{t.balance}</div>

                <div className="team-selected-row">
                  {t.selected.length === 0 ? (
                    <div>No players</div>
                  ) : (
                    t.selected.map((p) => (
                      <div className="selected-person-card" key={p.id}>
                        <img src={p.img} />
                        <div className="player-card-name">{p.name}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const player = players[playerIndex];

  return (
    <div className="app-root">
      <div className="auction-grid">

        <div className="left-image">
          <div className="image-frame">
            <img src={player.img} />
          </div>
        </div>

        <div className="right-panel">
          <div className="teams-row">
            {teams.map((t, i) => (
              <div className="team-pill" key={i}>
                <img className="team-logo" src={t.logo} />
                <div className="team-info">
                  <div className="team-name-line">{t.name}</div>
                  <div className="team-pledge">Call: ₹{pledges[i]}</div>
                  <div className="team-balance-small">Bal: ₹{t.balance}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="bidding-main">
            <div className="current-box">
              <div className="current-label">Player Base</div>
              <div className="current-base">₹{player.basePrice}</div>

              <div className="current-label">Highest</div>
              <div className="current-highest">₹{highestBid}</div>

              <div className="current-bidder">
                {highestBidder === null ? "No bids" : teams[highestBidder].name}
              </div>

              <div className="next-amount">
                Next bid: ₹{nextBidAmount()}
              </div>

              {timer !== null && (
                <div className="timer-display">Time left: {timer}s</div>
              )}
            </div>

            <div className="bidders-grid">
              {teams.map((t, i) => (
                <div className="bidder-box" key={i}>
                  <div className="bidder-top">
                    <img className="team-logo-mini" src={t.logo} />
                    <div className="bidder-name">{t.name}</div>
                    <div className="bidder-bal">₹{t.balance}</div>
                  </div>

                  <div className="pledge-display">Pledge: ₹{pledges[i]}</div>

                  <button
                    className="bid-button"
                    disabled={!canTeamBid(i) || biddingLocked}
                    onClick={() => handleBid(i)}
                  >
                    Bid +₹{INCREMENT}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bottom-controls">
            <button className="prev-auction-btn" onClick={loadPreviousAuction}>
              Load Previous Auction
            </button>

            <button
              className="end-btn"
              onClick={finalizeRound}
              disabled={biddingLocked}
            >
              END BID
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showWinPopup && winInfo && (
          <motion.div className="win-popup-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="win-popup" initial={{ scale: 0.6 }} animate={{ scale: 1 }} exit={{ scale: 0.6 }}>
              <img src={teams[winInfo.teamIdx].logo} className="win-team-logo" />
              <div className="win-text">Winner</div>
              <div className="win-team-name">{teams[winInfo.teamIdx].name}</div>
              <div className="win-amount">₹{winInfo.amount}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
