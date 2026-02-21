// ================================
// PHASER GAME CONFIG
// ================================

const config = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#000',
  pixelArt: true,
  scene: {
    preload,
    create,
    update
  }
};

new Phaser.Game(config);

// ================================
// GLOBAL STATE
// ================================

let boy, girl;
let groundY;
let currentState = 'idle';

let introState = 'black'; // black, cardSlide, cardIdle, hugScene, typing
let card;
let typingText;
let clickText;

let messages = [
  "hey Babe! A Very Happy Anniversary My Cutiepie!",
  "This one year has been the best year of my entire life. I have never been so grateful until I found you. I hope that many years down the line all i am blessed with wrinkles on your face and children who look and behave like you. I love you sooo much and the years to come."
];

let currentMessageIndex = 0;
let fullMessage = "";
let displayedMessage = "";
let typingSpeed = 30;
let isTyping = false;


// ================================
// PRELOAD
// ================================

function preload() {

  // CARD (SINGLE IMAGE)
  this.load.image('card', 'assets/template.png');


  // BACKGROUND (single image)
  this.load.image('bg', 'assets/bg.png');

  // ---------- IDLE ----------
  this.load.spritesheet('girlIdle', 'assets/a.png', {
    frameWidth: 159, // CHANGE IF NEEDED
    frameHeight: 193
  });

  this.load.spritesheet('boyIdle', 'assets/b.png', {
    frameWidth: 177,
    frameHeight: 230
  });

  // ---------- CRYING ----------
  this.load.spritesheet('boyCry', 'assets/cryingfacingleftboy.png', {
    frameWidth: 136,
    frameHeight: 124
  });

  this.load.spritesheet('girlCry', 'assets/cryingfacingrightgirl.png', {
    frameWidth: 157,
    frameHeight: 172
  });

  // ---------- RUNNING (LEFT → RIGHT BASE) ----------
  this.load.spritesheet('boyRun', 'assets/lefttorightboy.png', {
    frameWidth: 163,
    frameHeight: 215
  });

  this.load.spritesheet('girlRun', 'assets/lefttorightgirl.png', {
    frameWidth: 144,
    frameHeight: 179
  });

  // ---------- HUG ----------
  this.load.spritesheet('hug', 'assets/hug.png', {
    frameWidth: 119,
    frameHeight: 120
  });
}

// ================================
// CREATE
// ================================

function create() {

  // BACKGROUND
  const bg = this.add.image(0, 0, 'bg').setOrigin(0);
  bg.setDisplaySize(this.scale.width, this.scale.height);

  groundY = this.scale.height * 0.75;

  // Hide background initially
bg.setVisible(false);

// Create card (hidden at start)
card = this.add.image(this.scale.width / 2, this.scale.height + 400, 'card');
card.setDisplaySize(700, 500);

// Text object (hidden)
typingText = this.add.text(
  this.scale.width / 2,
  this.scale.height / 2,
  "",
  {
    fontFamily: "'Press Start 2P'",
    fontSize: "18px",
    color: "#6b3e26",
    align: "center",
    wordWrap: { width: 600 }
  }
).setOrigin(0.5);
typingText.setVisible(false);

// Blinking click text
clickText = this.add.text(
  this.scale.width / 2,
  this.scale.height / 2 + 220,
  "click enter 𖹭",
  {
    fontFamily: "'Press Start 2P'",
    fontSize: "14px",
    color: "#6b3e26"
  }
).setOrigin(0.5);

clickText.setVisible(false);

// Blink effect
this.time.addEvent({
  delay: 500,
  loop: true,
  callback: () => {
    if (clickText.visible) {
      clickText.visible = !clickText.visible;
    }
  }
});


  // GIRL
  girl = this.add.sprite(this.scale.width * 0.35, groundY, 'girlIdle')
    .setOrigin(0.5, 1)
    .setInteractive({ draggable: true });

  // BOY
  boy = this.add.sprite(this.scale.width * 0.65, groundY, 'boyIdle')
    .setOrigin(0.5, 1)
    .setInteractive({ draggable: true });

  // STORE IDLE HEIGHTS (REFERENCE SIZE)
  girl.idleHeight = girl.height;
  boy.idleHeight = boy.height;

  // ---------- ANIMATIONS ----------
  makeAnim(this, 'girlIdle', 'girlIdle', 4);
  makeAnim(this, 'boyIdle', 'boyIdle', 4);
  makeAnim(this, 'girlCry', 'girlCry', 4);
  makeAnim(this, 'boyCry', 'boyCry', 4);
  makeAnim(this, 'girlRun', 'girlRun', 6);
  makeAnim(this, 'boyRun', 'boyRun', 6);
  makeAnim(this, 'hugAnim', 'hug', 4);

  girl.play('girlIdle');
  boy.play('boyIdle');

  // ---------- DRAG EVENTS ----------
  this.input.on('dragstart', (pointer, obj) => {

    if (currentState !== 'idle' || introState !== 'garden') return;

    if (obj === boy) {
      currentState = 'draggingBoy';
      girl.play('girlCry');
    }

    if (obj === girl) {
      currentState = 'draggingGirl';
      boy.play('boyCry');
    }

    obj.setDepth(10);
  });

  this.input.on('drag', (pointer, obj, x, y) => {
    obj.x = x;
    obj.y = Phaser.Math.Clamp(y, groundY - 200, groundY);
  });

  this.input.on('dragend', (pointer, obj) => {

    obj.setDepth(5);
    obj.y = groundY;

    if (currentState !== 'idle') {
      reunite(this);
    }
  });

  this.input.keyboard.on('keydown-ENTER', () => {

  // BLACK → CARD SLIDE
  if (introState === 'black') {

    introState = 'cardSlide';

    this.tweens.add({
      targets: card,
      y: this.scale.height / 2,
      duration: 800,
      ease: 'Power2',
      onComplete: () => {
        introState = 'cardIdle';
        clickText.setVisible(true);
      }
    });
  }

  // CARD → HUG
  else if (introState === 'cardIdle') {

    clickText.setVisible(false);
    introState = 'hugScene';

    reunite(this); // reuse your reunion logic
  }

  // AFTER MESSAGE FINISHED
  else if (introState === 'typing' && !isTyping) {

    if (currentMessageIndex < messages.length - 1) {
      currentMessageIndex++;
      startTyping(this);
    } else {
      endIntro(this);
    }
  }

});

}

// ================================
// UPDATE (EMPTY ON PURPOSE)
// ================================

function update() {}

// ================================
// HELPERS
// ================================

function makeAnim(scene, key, sheet, fps) {
  scene.anims.create({
    key,
    frames: scene.anims.generateFrameNumbers(sheet),
    frameRate: fps,
    repeat: -1
  });
}

function normalizeHeight(sprite, targetHeight) {
  const scale = targetHeight / sprite.height;
  sprite.setScale(scale);
}

// ================================
// REUNION LOGIC
// ================================

function reunite(scene) {

  currentState = 'reuniting';

  girl.stop();
  boy.stop();

  const meetX = (girl.x + boy.x) / 2;

  // Face each other
  if (girl.x < boy.x) {
    girl.setFlipX(false);
    boy.setFlipX(true);
  } else {
    girl.setFlipX(true);
    boy.setFlipX(false);
  }

  // PLAY FIRST
  girl.play('girlRun');
  boy.play('boyRun');

  // THEN normalize to idle size (important)
  normalizeHeight(girl, girl.idleHeight);
  normalizeHeight(boy, boy.idleHeight);

  scene.tweens.add({
    targets: girl,
    x: meetX - 8,
    duration: 800,
    ease: 'Linear'
  });

  scene.tweens.add({
    targets: boy,
    x: meetX + 8,
    duration: 800,
    ease: 'Linear',
    onComplete: () => hug(scene)
  });
}

// ================================
// HUG SEQUENCE
// ================================

function hug(scene) {

  currentState = 'hugging';

  girl.setVisible(false);
  boy.setVisible(false);

  const hugSprite = scene.add.sprite(
    (girl.x + boy.x) / 2,
    groundY,
    'hug'
  ).setOrigin(0.5, 1);

  normalizeHeight(hugSprite, girl.idleHeight);

  hugSprite.play('hugAnim');

  scene.time.delayedCall(3000, () => {

  hugSprite.destroy();

  // Keep characters hidden after hug
  girl.setVisible(false);
  boy.setVisible(false);

  // Do NOT reset position
  // Do NOT play idle
  // Do NOT set currentState = 'idle'

  startTyping(scene);

});

}

function startTyping(scene) {

  introState = 'typing';
  typingText.setVisible(true);

  fullMessage = messages[currentMessageIndex];
  displayedMessage = "";
  typingText.setText("");
  isTyping = true;

  scene.time.addEvent({
    delay: typingSpeed,
    repeat: fullMessage.length - 1,
    callback: () => {

      displayedMessage += fullMessage[displayedMessage.length];
      typingText.setText(displayedMessage);

      if (displayedMessage.length === fullMessage.length) {
        isTyping = false;
        clickText.setVisible(true);
      }
    }
  });
}

function endIntro(scene) {

  introState = 'garden';

  card.destroy();
  typingText.destroy();
  clickText.destroy();

  // Show background again
  scene.children.list[0].setVisible(true);

  // Reset characters
  girl.setVisible(true);
  boy.setVisible(true);

  girl.x = scene.scale.width * 0.35;
  boy.x = scene.scale.width * 0.65;

  girl.setScale(1);
  boy.setScale(1);

  girl.play('girlIdle');
  boy.play('boyIdle');

  currentState = 'idle';
}

