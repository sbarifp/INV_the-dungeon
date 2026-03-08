function _defineProperty(obj, key, value) {if (key in obj) {Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true });} else {obj[key] = value;}return obj;}const { PureComponent } = React;
const { createStore, applyMiddleware, combineReducers, bindActionCreators } = Redux;
const { connect, Provider } = ReactRedux;

const Store = applyMiddleware()(createStore);

// Move hero
function moveHero(dungeon, direction, y, x) {
  let dungeonArr = dungeon.map((row, i) => {
    return row.split(',');
  });

  let weapons = ['Knife', 'Hammer', 'Arcane Mace', 'Dragon Bow'];
  let pickedWeapon = '';

  switch (direction) {
    case 37: // left
      var actionType = moveType(dungeonArr, y, x - 1);
      if (actionType == 'MOVE' || actionType == 'HEAL' || actionType == 'WEAPON') {
        dungeonArr[y][x] = '';
        dungeonArr[y][--x] = 'hero';
      } else if (actionType == 'ATTACK') {
        dungeonArr[y][--x] = '';
      }

      break;
    case 38: // top
      var actionType = moveType(dungeonArr, y - 1, x);
      if (actionType == 'MOVE' || actionType == 'HEAL' || actionType == 'WEAPON') {
        dungeonArr[y][x] = '';
        dungeonArr[--y][x] = 'hero';
      } else if (actionType == 'ATTACK') {
        dungeonArr[--y][x] = '';
      }

      break;
    case 39: // right
      var actionType = moveType(dungeonArr, y, x + 1);
      if (actionType == 'MOVE' || actionType == 'HEAL' || actionType == 'WEAPON') {
        dungeonArr[y][x] = '';
        dungeonArr[y][++x] = 'hero';
      } else if (actionType == 'ATTACK') {
        dungeonArr[y][++x] = '';
      }

      break;
    case 40: // bottom
      var actionType = moveType(dungeonArr, y + 1, x);
      if (actionType == 'MOVE' || actionType == 'HEAL' || actionType == 'WEAPON') {
        dungeonArr[y][x] = '';
        dungeonArr[++y][x] = 'hero';
      } else if (actionType == 'ATTACK') {
        dungeonArr[++y][x] = '';
      }

    default:}


  let newDungeon = dungeonArr.map((row, i) => {
    return row.join(',');
  });

  return {
    type: actionType,
    dungeon: newDungeon,
    heroCoords: { y: y, x: x } };

}

// return action for reducer
function moveType(dungeon, y, x) {
  let type = 'MOVE';

  switch (dungeon[y][x]) {
    case 'wall':
      type = 'STAY';
      break;
    case 'enemy':
      type = 'ATTACK';
      break;
    case 'boss':
      type = 'ATTACK_BOSS';
      break;
    case 'medkit':
      type = 'HEAL';
      break;
    case 'weapon':
      type = 'WEAPON';}

  return type;
}

// Create random dungeon
function makeDungeon(width = 50, height = 50, addCharacters = true) {
  let field = [];

  for (let i = 0; i < height; i++) {
    let row = [];
    for (let x = 0; x < width; x++) {

      // Create walls around dungeon edges
      if (i == 0 || x == 0 || i == height - 1 || x == width - 1) {
        row.push('wall');
        continue;
      }

      let wall = Math.random() < 0.35 ? 'wall' : '';
      row.push(wall);
    }

    field.push(row);
  }

  let dungeonMap = improveWalls(field, width, height);
  let mapAndHero = addItems({ width, height, map: dungeonMap, width, height });

  let map = [];
  for (let i = 0; i < height; i++) {
    map.push(mapAndHero.map[i].join(','));
  }

  const heroStats = { health: 105, attack: 5, weapon: 'fist', experience: 0, levelUp: 100, level: 1 };
  const enemyStats = { health: 5, attack: 10, experience: 20 };
  const bossStats = { health: 200, attack: 20, experience: 1000 };

  return {
    type: 'MAKE_DUNGEON',
    dungeon: map,
    heroCoords: mapAndHero.heroCoords,
    heroStats,
    enemyStats,
    bossStats };

}

// Add hero, enemies and any items to map
function addItems(obj) {

  if (!obj.enemies) obj.enemies = 15;
  if (!obj.weapons) obj.weapons = 5;
  if (!obj.medkit) obj.medkit = 10;
  if (!obj.boss) obj.boss = 1;

  // Create hero
  let freeItem = randomFreeCell(obj.map, obj.width, obj.height);
  obj.map[freeItem[0]][freeItem[1]] = 'hero';
  let heroCoords = { y: freeItem[0], x: freeItem[1] };

  // Create Boss
  freeItem = randomFreeCell(obj.map, obj.width, obj.height);
  obj.map[freeItem[0]][freeItem[1]] = 'boss';

  // Create Enemies
  for (let i = 0; i < obj.enemies; i++) {
    freeItem = randomFreeCell(obj.map, obj.width, obj.height);
    obj.map[freeItem[0]][freeItem[1]] = 'enemy';
  }

  // Create Weapons
  for (let i = 0; i < obj.weapons; i++) {
    freeItem = randomFreeCell(obj.map, obj.width, obj.height);
    obj.map[freeItem[0]][freeItem[1]] = 'weapon';
  }

  // Create Medical box
  for (let x = 0; x < obj.medkit; x++) {
    freeItem = randomFreeCell(obj.map, obj.width, obj.height);
    obj.map[freeItem[0]][freeItem[1]] = 'medkit';
  }

  return { map: obj.map, heroCoords };
}

// output free cell
function randomFreeCell(dungeon, width, height) {
  let freeCell = 0;

  while (!freeCell) {
    let row = randomInteger(3, height - 3);
    let cell = randomInteger(3, width - 3);

    if (!dungeon[row][cell] && checkNeighbors(row, cell, dungeon, true) < 2) {
      freeCell = [row, cell];
    }
  }

  return freeCell;
}

function randomInteger(min, max) {
  let rand = min - 0.5 + Math.random() * (max - min + 1);
  rand = Math.round(rand);
  return rand;
}

// improve dungeon walls
function improveWalls(dungeon, width, height) {
  for (let i = 0; i < height; i++) {
    for (let x = 0; x < height; x++) {
      let neighbors = checkNeighbors(i, x, dungeon, false);
      if (!dungeon[i][x]) {
        if (neighbors >= 3) {
          dungeon[i][x] = 'wall';
          continue;
        }
      } else {
        if (neighbors <= 1) {
          dungeon[i][x] = '';
        }
      }
    }
  }

  return dungeon;
}

// Return wall count around the current cell
function checkNeighbors(row, cell, field, deep = false) {
  let fieldWidth = field[0].length - 1;
  let fieldHeight = field.length - 1;

  let neighbors = {};
  let neighborsCount = 0;

  neighbors.left = cell <= 0 ? fieldWidth - 1 : cell - 1;
  neighbors.right = cell >= fieldWidth ? 0 : cell + 1;
  neighbors.top = row <= 0 ? fieldHeight : row - 1;
  neighbors.bottom = row >= fieldHeight ? 0 : row + 1;

  neighborsCount += field[neighbors.top][cell] ? 1 : 0;
  neighborsCount += field[row][neighbors.right] ? 1 : 0;
  neighborsCount += field[neighbors.bottom][cell] ? 1 : 0;
  neighborsCount += field[row][neighbors.left] ? 1 : 0;

  if (deep) {
    neighborsCount += field[neighbors.bottom][neighbors.left] ? 1 : 0;
    neighborsCount += field[neighbors.bottom][neighbors.right] ? 1 : 0;
    neighborsCount += field[neighbors.top][neighbors.right] ? 1 : 0;
    neighborsCount += field[neighbors.top][neighbors.left] ? 1 : 0;
  }

  return neighborsCount;
}

// Reducer
function dungeonReducer(state = [], action) {
  switch (action.type) {
    case 'MAKE_DUNGEON':
      return { ...state,
        dungeon: action.dungeon,
        heroCoords: action.heroCoords,
        heroStats: action.heroStats,
        enemyStats: action.enemyStats,
        bossStats: action.bossStats,
        weapons: ['Knife', 'Hammer', 'Arcane Mace', 'Dragon Bow', 'stick'] };

      break;
    case 'MOVE':
      return { ...state, dungeon: action.dungeon, heroCoords: action.heroCoords };
      break;
    case 'HEAL':
      return { ...state,
        dungeon: action.dungeon,
        heroCoords: action.heroCoords,
        heroStats: {
          health: state.heroStats.health + 20,
          weapon: state.heroStats.weapon,
          attack: state.heroStats.attack,
          experience: state.heroStats.experience,
          levelUp: state.heroStats.levelUp,
          level: state.heroStats.level } };


    case 'ATTACK':
      let experience = state.heroStats.experience + state.enemyStats.experience;
      let attack = state.heroStats.attack;
      let level = state.heroStats.level;
      let levelUp = state.heroStats.levelUp;

      // Next level
      if (experience % levelUp == 0) {
        attack += 5;
        level += 1;
      }

      return { ...state,
        dungeon: action.dungeon,
        heroStats: {
          health: state.heroStats.health - state.enemyStats.attack,
          weapon: state.heroStats.weapon,
          attack: attack,
          experience: experience,
          levelUp: state.heroStats.levelUp,
          level: level } };


    case 'WEAPON':
      return { ...state,
        dungeon: action.dungeon,
        heroCoords: action.heroCoords,
        heroStats: {
          health: state.heroStats.health,
          weapon: state.weapons.shift(),
          attack: state.heroStats.attack + 1,
          experience: state.heroStats.experience,
          levelUp: state.heroStats.levelUp,
          level: state.heroStats.level } };



    case 'ATTACK_BOSS':
      return { ...state,
        dungeon: action.dungeon,
        heroStats: {
          health: state.heroStats.health - state.bossStats.attack,
          weapon: state.heroStats.weapon,
          attack: state.heroStats.attack,
          experience: state.heroStats.experience,
          levelUp: state.heroStats.levelUp,
          level: state.heroStats.level },

        bossStats: {
          health: state.bossStats.health - state.heroStats.attack,
          attack: state.bossStats.attack,
          experience: state.bossStats.experience } };}




  return state;
}

// Container
class GameField extends PureComponent {
  constructor(props) {
    super(props);_defineProperty(this, "keydownHandler",













    event => {
      if (event.keyCode < 37 || event.keyCode > 40) return;

      event.preventDefault();
      this.props.moveHero(this.props.dungeon, event.keyCode, this.props.heroCoords.y, this.props.heroCoords.x);

      if (this.props.boss.health <= 0) {
        let messageContainer = document.getElementById('message');
        messageContainer.classList.add('modal-window');
        messageContainer.innerHTML = '<h1>You defeated the hardest boss ever!!!</h1><div>Click anywhere to restart</div>';
      }

      if (this.props.heroStats.health <= 0) {
        let messageContainer = document.getElementById('message');
        messageContainer.classList.add('modal-window');
        messageContainer.innerHTML = '<h2>Your hero was killed :(</h2><div>Click anywhere to restart</div>';
      }
    });_defineProperty(this, "clearMessage",

    () => {
      let messageContainer = document.getElementById('message');
      messageContainer.classList.remove('modal-window');
      messageContainer.innerHTML = '';
      this.props.makeDungeon();
    });_defineProperty(this, "renderField",

    () => {
      if (!this.props.dungeon) return;

      return this.props.dungeon.map((row, i) => {
        let rowArr = row.split(',');
        let gameCell = rowArr.map((cell, x) => {
          if (this.props.heroCoords.y + this.visiblePart < i || this.props.heroCoords.y - this.visiblePart > i) {
            return;
          }

          if (this.props.heroCoords.x + this.visiblePart < x || this.props.heroCoords.x - this.visiblePart > x) {
            return;
          }

          this.cellClass = '';
          switch (cell) {
            case 'wall':
              this.cellClass = 'wall';
              break;
            case 'hero':
              this.cellClass = 'hero';
              break;
            case 'enemy':
              this.cellClass = 'enemy';
              break;
            case 'boss':
              this.cellClass = 'boss';
              break;
            case 'medkit':
              this.cellClass = 'medkit';
              break;
            case 'weapon':
              this.cellClass = 'weapon';}


          return /*#__PURE__*/(
            React.createElement("div", { key: x, className: this.cellClass }));


        });
        return /*#__PURE__*/React.createElement("div", { className: "dungeon-row", key: i }, gameCell);
      });
    });this.props.makeDungeon(51, 51);this.visiblePart = 7;}componentDidMount() {window.addEventListener('keydown', this.keydownHandler);}componentWillUnmount() {window.removeEventListener('keydown', this.keydownHandler, false);}

  render() {
    return /*#__PURE__*/(
      React.createElement("div", { className: "dungeon" }, /*#__PURE__*/
      React.createElement("div", { className: "dungeon-tbody dungeon-wrapper" },
      this.renderField()), /*#__PURE__*/

      React.createElement("div", { className: "control-panel" }, /*#__PURE__*/
      React.createElement("div", null, "Health: ", this.props.heroStats ? this.props.heroStats.health : ''), /*#__PURE__*/
      React.createElement("div", null, "Weapon: ", this.props.heroStats ? this.props.heroStats.weapon : ''), /*#__PURE__*/
      React.createElement("div", null, "Experience: ", this.props.heroStats ? this.props.heroStats.experience : ''), /*#__PURE__*/
      React.createElement("div", null, "Level: ", this.props.heroStats ? this.props.heroStats.level : ''), /*#__PURE__*/
      React.createElement("div", null, "Attack: ", this.props.heroStats ? this.props.heroStats.attack : ''), /*#__PURE__*/
      React.createElement("div", null, "Boss Health: ", this.props.boss ? this.props.boss.health : '')), /*#__PURE__*/

      React.createElement("div", { onClick: this.clearMessage, id: "message" })));


  }}


const mapStateToProps = state => ({
  dungeon: state.dungeon.dungeon,
  heroCoords: state.dungeon.heroCoords,
  heroStats: state.dungeon.heroStats,
  boss: state.dungeon.bossStats });


const mapDispatchToProps = dispatch => bindActionCreators({
  makeDungeon, moveHero },
dispatch);

const DungeonGame = connect(mapStateToProps, mapDispatchToProps)(GameField);

const rootReducer = combineReducers({
  dungeon: dungeonReducer });


ReactDOM.render( /*#__PURE__*/
React.createElement(Provider, { store: Store(rootReducer) }, /*#__PURE__*/
React.createElement(DungeonGame, null)),

document.querySelector('.container'));