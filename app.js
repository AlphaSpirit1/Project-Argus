// Game State - stored in memory
const gameState = {
  homeTeam: {
    name: 'Home Team',
    players: [],
    quickScore: 0
  },
  opponentTeam: {
    name: 'Opponent',
    players: [],
    quickScore: 0
  },
  currentTeam: 'home'
};

// Initialize player object
function createPlayer(name, number) {
  return {
    name: name,
    number: number,
    stats: {
      twoMade: 0,
      twoAttempts: 0,
      threeMade: 0,
      threeAttempts: 0,
      ftMade: 0,
      ftAttempts: 0,
      rebounds: 0,
      assists: 0,
      blocks: 0,
      steals: 0,
      fouls: 0
    }
  };
}

// Update team name
function updateTeamName(team) {
  const inputId = team === 'home' ? 'homeTeamName' : 'opponentTeamName';
  const displayId = team === 'home' ? 'homeTeamDisplay' : 'opponentTeamDisplay';
  const tabId = team === 'home' ? 'homeTab' : 'opponentTab';
  
  const newName = document.getElementById(inputId).value.trim();
  
  if (newName) {
    if (team === 'home') {
      gameState.homeTeam.name = newName;
    } else {
      gameState.opponentTeam.name = newName;
    }
    
    document.getElementById(displayId).textContent = newName;
    document.getElementById(tabId).innerHTML = `${team === 'home' ? '🏠' : '🏀'} ${newName}`;
  }
}

// Add player to team
function addPlayer(team) {
  const nameInputId = team === 'home' ? 'homePlayerName' : 'opponentPlayerName';
  const numberInputId = team === 'home' ? 'homePlayerNumber' : 'opponentPlayerNumber';
  
  const name = document.getElementById(nameInputId).value.trim();
  const number = document.getElementById(numberInputId).value.trim();
  
  if (!name || !number) {
    alert('Please enter both player name and jersey number.');
    return;
  }
  
  const teamData = team === 'home' ? gameState.homeTeam : gameState.opponentTeam;
  
  // Check if jersey number already exists
  if (teamData.players.some(p => p.number === number)) {
    alert(`Jersey number ${number} is already taken on this team.`);
    return;
  }
  
  const player = createPlayer(name, number);
  teamData.players.push(player);
  
  // Clear inputs
  document.getElementById(nameInputId).value = '';
  document.getElementById(numberInputId).value = '';
  
  renderPlayers(team);
  updateScore();
}

// Remove player from team
function removePlayer(team, playerNumber) {
  if (!confirm('Are you sure you want to remove this player?')) {
    return;
  }
  
  const teamData = team === 'home' ? gameState.homeTeam : gameState.opponentTeam;
  teamData.players = teamData.players.filter(p => p.number !== playerNumber);
  
  renderPlayers(team);
  updateScore();
}

// Update stat for a player
function updateStat(team, playerNumber, statType, change) {
  const teamData = team === 'home' ? gameState.homeTeam : gameState.opponentTeam;
  const player = teamData.players.find(p => p.number === playerNumber);
  
  if (!player) return;
  
  player.stats[statType] = Math.max(0, player.stats[statType] + change);
  
  // Ensure makes don't exceed attempts for shooting stats
  if (statType === 'twoMade' && player.stats.twoMade > player.stats.twoAttempts) {
    player.stats.twoAttempts = player.stats.twoMade;
  }
  if (statType === 'threeMade' && player.stats.threeMade > player.stats.threeAttempts) {
    player.stats.threeAttempts = player.stats.threeMade;
  }
  if (statType === 'ftMade' && player.stats.ftMade > player.stats.ftAttempts) {
    player.stats.ftAttempts = player.stats.ftMade;
  }
  
  // Ensure attempts are at least equal to makes
  if (statType === 'twoAttempts' && player.stats.twoAttempts < player.stats.twoMade) {
    player.stats.twoAttempts = player.stats.twoMade;
  }
  if (statType === 'threeAttempts' && player.stats.threeAttempts < player.stats.threeMade) {
    player.stats.threeAttempts = player.stats.threeMade;
  }
  if (statType === 'ftAttempts' && player.stats.ftAttempts < player.stats.ftMade) {
    player.stats.ftAttempts = player.stats.ftMade;
  }
  
  renderPlayers(team);
  updateScore();
}

// Edit player name
function editPlayerName(team, playerNumber) {
  const teamData = team === 'home' ? gameState.homeTeam : gameState.opponentTeam;
  const player = teamData.players.find(p => p.number === playerNumber);
  
  if (!player) return;
  
  const newName = prompt('Enter new player name:', player.name);
  if (newName && newName.trim()) {
    player.name = newName.trim();
    renderPlayers(team);
  }
}

// Calculate player points
function calculatePoints(player) {
  return (player.stats.twoMade * 2) + 
         (player.stats.threeMade * 3) + 
         (player.stats.ftMade * 1);
}

// Calculate shooting percentage
function calculatePercentage(made, attempts) {
  if (attempts === 0) return '--';
  return ((made / attempts) * 100).toFixed(1) + '%';
}

// Calculate field goal percentage
function calculateFGPercentage(player) {
  const totalMade = player.stats.twoMade + player.stats.threeMade;
  const totalAttempts = player.stats.twoAttempts + player.stats.threeAttempts;
  return calculatePercentage(totalMade, totalAttempts);
}

// Render players for a team
function renderPlayers(team) {
  const containerId = team === 'home' ? 'homePlayersStats' : 'opponentPlayersStats';
  const container = document.getElementById(containerId);
  const teamData = team === 'home' ? gameState.homeTeam : gameState.opponentTeam;
  
  if (teamData.players.length === 0) {
    container.innerHTML = '<p class="empty-state">No players added yet. Add players to start tracking stats.</p>';
    return;
  }
  
  container.innerHTML = teamData.players.map(player => {
    const points = calculatePoints(player);
    const fgPct = calculateFGPercentage(player);
    const ftPct = calculatePercentage(player.stats.ftMade, player.stats.ftAttempts);
    const threePct = calculatePercentage(player.stats.threeMade, player.stats.threeAttempts);
    
    return `
      <div class="player-card">
        <div class="player-header">
          <div class="player-info">
            <div class="player-number">${player.number}</div>
            <div class="player-name-display">${player.name}</div>
          </div>
          <div class="player-actions">
            <button class="btn btn--sm btn--secondary" onclick="editPlayerName('${team}', '${player.number}')">
              ✏️ Edit
            </button>
            <button class="btn btn--sm btn--danger" onclick="removePlayer('${team}', '${player.number}')">
              🗑️
            </button>
          </div>
        </div>
        
        <div class="stats-grid">
          <!-- 2-Point FG -->
          <div class="stat-item">
            <span class="stat-label">2PT FG</span>
            <div class="stat-controls">
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'twoMade', -1)">-</button>
              <span class="stat-value">${player.stats.twoMade}/${player.stats.twoAttempts}</span>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'twoMade', 1); updateStat('${team}', '${player.number}', 'twoAttempts', 1)">✓</button>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'twoAttempts', 1)">✗</button>
            </div>
          </div>
          
          <!-- 3-Point FG -->
          <div class="stat-item">
            <span class="stat-label">3PT FG</span>
            <div class="stat-controls">
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'threeMade', -1)">-</button>
              <span class="stat-value">${player.stats.threeMade}/${player.stats.threeAttempts}</span>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'threeMade', 1); updateStat('${team}', '${player.number}', 'threeAttempts', 1)">✓</button>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'threeAttempts', 1)">✗</button>
            </div>
          </div>
          
          <!-- Free Throws -->
          <div class="stat-item">
            <span class="stat-label">Free Throws</span>
            <div class="stat-controls">
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'ftMade', -1)">-</button>
              <span class="stat-value">${player.stats.ftMade}/${player.stats.ftAttempts}</span>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'ftMade', 1); updateStat('${team}', '${player.number}', 'ftAttempts', 1)">✓</button>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'ftAttempts', 1)">✗</button>
            </div>
          </div>
          
          <!-- Rebounds -->
          <div class="stat-item">
            <span class="stat-label">Rebounds</span>
            <div class="stat-controls">
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'rebounds', -1)">-</button>
              <span class="stat-value">${player.stats.rebounds}</span>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'rebounds', 1)">+</button>
            </div>
          </div>
          
          <!-- Assists -->
          <div class="stat-item">
            <span class="stat-label">Assists</span>
            <div class="stat-controls">
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'assists', -1)">-</button>
              <span class="stat-value">${player.stats.assists}</span>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'assists', 1)">+</button>
            </div>
          </div>
          
          <!-- Blocks -->
          <div class="stat-item">
            <span class="stat-label">Blocks</span>
            <div class="stat-controls">
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'blocks', -1)">-</button>
              <span class="stat-value">${player.stats.blocks}</span>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'blocks', 1)">+</button>
            </div>
          </div>
          
          <!-- Steals -->
          <div class="stat-item">
            <span class="stat-label">Steals</span>
            <div class="stat-controls">
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'steals', -1)">-</button>
              <span class="stat-value">${player.stats.steals}</span>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'steals', 1)">+</button>
            </div>
          </div>
          
          <!-- Fouls -->
          <div class="stat-item">
            <span class="stat-label">Fouls</span>
            <div class="stat-controls">
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'fouls', -1)">-</button>
              <span class="stat-value">${player.stats.fouls}</span>
              <button class="stat-btn" onclick="updateStat('${team}', '${player.number}', 'fouls', 1)">+</button>
            </div>
          </div>
        </div>
        
        <div class="player-summary">
          <div class="summary-stat">
            <span class="summary-label">PTS</span>
            <span class="summary-value">${points}</span>
          </div>
          <div class="summary-stat">
            <span class="summary-label">FG%</span>
            <span class="summary-value">${fgPct}</span>
          </div>
          <div class="summary-stat">
            <span class="summary-label">3PT%</span>
            <span class="summary-value">${threePct}</span>
          </div>
          <div class="summary-stat">
            <span class="summary-label">FT%</span>
            <span class="summary-value">${ftPct}</span>
          </div>
          <div class="summary-stat">
            <span class="summary-label">REB</span>
            <span class="summary-value">${player.stats.rebounds}</span>
          </div>
          <div class="summary-stat">
            <span class="summary-label">AST</span>
            <span class="summary-value">${player.stats.assists}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Update scoreboard
function updateScore() {
  const homeScore = calculateTeamScore(gameState.homeTeam);
  const opponentScore = calculateTeamScore(gameState.opponentTeam);
  
  document.getElementById('homeScore').textContent = homeScore;
  document.getElementById('opponentScore').textContent = opponentScore;
}

// Calculate team score
function calculateTeamScore(team) {
  let score = team.quickScore;
  
  team.players.forEach(player => {
    score += calculatePoints(player);
  });
  
  return score;
}

// Add quick score for opponent
function addOpponentQuickScore(points) {
  gameState.opponentTeam.quickScore += points;
  updateScore();
}

// Switch between teams
function switchTeam(team) {
  gameState.currentTeam = team;
  
  // Update tabs
  document.getElementById('homeTab').classList.toggle('active', team === 'home');
  document.getElementById('opponentTab').classList.toggle('active', team === 'opponent');
  
  // Update sections
  document.getElementById('homeTeamSection').classList.toggle('active', team === 'home');
  document.getElementById('opponentTeamSection').classList.toggle('active', team === 'opponent');
}

// Export to CSV
function exportToCSV() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const filename = `basketball_stats_${gameState.homeTeam.name}_vs_${gameState.opponentTeam.name}_${timestamp}.csv`;
  
  // CSV Headers
  let csv = 'Team Name,Player Name,Jersey #,2PM,2PA,3PM,3PA,FTM,FTA,REB,AST,BLK,STL,PF,FG%,FT%,3PT%,PTS\n';
  
  // Add home team players
  gameState.homeTeam.players.forEach(player => {
    const points = calculatePoints(player);
    const fgPct = calculateFGPercentage(player).replace('%', '');
    const ftPct = calculatePercentage(player.stats.ftMade, player.stats.ftAttempts).replace('%', '');
    const threePct = calculatePercentage(player.stats.threeMade, player.stats.threeAttempts).replace('%', '');
    
    csv += `"${gameState.homeTeam.name}","${player.name}",${player.number},`;
    csv += `${player.stats.twoMade},${player.stats.twoAttempts},`;
    csv += `${player.stats.threeMade},${player.stats.threeAttempts},`;
    csv += `${player.stats.ftMade},${player.stats.ftAttempts},`;
    csv += `${player.stats.rebounds},${player.stats.assists},`;
    csv += `${player.stats.blocks},${player.stats.steals},${player.stats.fouls},`;
    csv += `${fgPct},${ftPct},${threePct},${points}\n`;
  });
  
  // Add team totals for home team
  const homeStats = calculateTeamTotals(gameState.homeTeam);
  csv += `"${gameState.homeTeam.name}","TEAM TOTAL",--,`;
  csv += `${homeStats.twoMade},${homeStats.twoAttempts},`;
  csv += `${homeStats.threeMade},${homeStats.threeAttempts},`;
  csv += `${homeStats.ftMade},${homeStats.ftAttempts},`;
  csv += `${homeStats.rebounds},${homeStats.assists},`;
  csv += `${homeStats.blocks},${homeStats.steals},${homeStats.fouls},`;
  csv += `${homeStats.fgPct},${homeStats.ftPct},${homeStats.threePct},${homeStats.points}\n`;
  
  csv += '\n'; // Empty line between teams
  
  // Add opponent team players
  gameState.opponentTeam.players.forEach(player => {
    const points = calculatePoints(player);
    const fgPct = calculateFGPercentage(player).replace('%', '');
    const ftPct = calculatePercentage(player.stats.ftMade, player.stats.ftAttempts).replace('%', '');
    const threePct = calculatePercentage(player.stats.threeMade, player.stats.threeAttempts).replace('%', '');
    
    csv += `"${gameState.opponentTeam.name}","${player.name}",${player.number},`;
    csv += `${player.stats.twoMade},${player.stats.twoAttempts},`;
    csv += `${player.stats.threeMade},${player.stats.threeAttempts},`;
    csv += `${player.stats.ftMade},${player.stats.ftAttempts},`;
    csv += `${player.stats.rebounds},${player.stats.assists},`;
    csv += `${player.stats.blocks},${player.stats.steals},${player.stats.fouls},`;
    csv += `${fgPct},${ftPct},${threePct},${points}\n`;
  });
  
  // Add team totals for opponent team
  const opponentStats = calculateTeamTotals(gameState.opponentTeam);
  csv += `"${gameState.opponentTeam.name}","TEAM TOTAL",--,`;
  csv += `${opponentStats.twoMade},${opponentStats.twoAttempts},`;
  csv += `${opponentStats.threeMade},${opponentStats.threeAttempts},`;
  csv += `${opponentStats.ftMade},${opponentStats.ftAttempts},`;
  csv += `${opponentStats.rebounds},${opponentStats.assists},`;
  csv += `${opponentStats.blocks},${opponentStats.steals},${opponentStats.fouls},`;
  csv += `${opponentStats.fgPct},${opponentStats.ftPct},${opponentStats.threePct},${opponentStats.points}\n`;
  
  // Add final score
  csv += '\n';
  csv += `FINAL SCORE,${gameState.homeTeam.name},${calculateTeamScore(gameState.homeTeam)},${gameState.opponentTeam.name},${calculateTeamScore(gameState.opponentTeam)}\n`;
  
  // Add timestamp
  csv += `\nExported on,${new Date().toLocaleString()}\n`;
  
  // Create download
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
  
  alert('Stats exported successfully!');
}

// Calculate team totals
function calculateTeamTotals(team) {
  const totals = {
    twoMade: 0,
    twoAttempts: 0,
    threeMade: 0,
    threeAttempts: 0,
    ftMade: 0,
    ftAttempts: 0,
    rebounds: 0,
    assists: 0,
    blocks: 0,
    steals: 0,
    fouls: 0,
    points: 0
  };
  
  team.players.forEach(player => {
    totals.twoMade += player.stats.twoMade;
    totals.twoAttempts += player.stats.twoAttempts;
    totals.threeMade += player.stats.threeMade;
    totals.threeAttempts += player.stats.threeAttempts;
    totals.ftMade += player.stats.ftMade;
    totals.ftAttempts += player.stats.ftAttempts;
    totals.rebounds += player.stats.rebounds;
    totals.assists += player.stats.assists;
    totals.blocks += player.stats.blocks;
    totals.steals += player.stats.steals;
    totals.fouls += player.stats.fouls;
    totals.points += calculatePoints(player);
  });
  
  totals.points += team.quickScore;
  
  const totalFGMade = totals.twoMade + totals.threeMade;
  const totalFGAttempts = totals.twoAttempts + totals.threeAttempts;
  
  totals.fgPct = calculatePercentage(totalFGMade, totalFGAttempts).replace('%', '');
  totals.ftPct = calculatePercentage(totals.ftMade, totals.ftAttempts).replace('%', '');
  totals.threePct = calculatePercentage(totals.threeMade, totals.threeAttempts).replace('%', '');
  
  return totals;
}

// Reset game
function resetGame() {
  if (!confirm('Are you sure you want to reset the entire game? All data will be lost.')) {
    return;
  }
  
  gameState.homeTeam.players = [];
  gameState.homeTeam.quickScore = 0;
  gameState.opponentTeam.players = [];
  gameState.opponentTeam.quickScore = 0;
  
  renderPlayers('home');
  renderPlayers('opponent');
  updateScore();
  
  alert('Game has been reset.');
}

// Initialize app
function initApp() {
  updateScore();
  renderPlayers('home');
  renderPlayers('opponent');
}

// Start app when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}