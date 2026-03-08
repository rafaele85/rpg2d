import Phaser from 'phaser';

class GameScene extends Phaser.Scene {
    private player!: Phaser.Physics.Arcade.Sprite;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private enemies!: Phaser.Physics.Arcade.Group;
    private chests!: Phaser.Physics.Arcade.StaticGroup;

    preload() {
        // Load your map as a background image
        this.load.image('map', 'assets/map2.png');

        // Load sprites - with error handling
        this.load.image('player', 'assets/player.png');
        this.load.image('goblin', 'assets/goblin.png');
        this.load.image('chest', 'assets/chest.png');

        // Add error handlers
        this.load.on('loaderror', (file: any) => {
            console.error('❌ Failed to load:', file.key, file.src);
        });
    }

    create() {
        // Add the map as a background image
        const map = this.add.image(0, 0, 'map').setOrigin(0, 0);

        // Stretch to fill entire canvas
        map.setDisplaySize(this.cameras.main.width, this.cameras.main.height);

        const mapWidth = this.cameras.main.width;
        const mapHeight = this.cameras.main.height;

        console.log('Canvas size:', mapWidth, 'x', mapHeight);

            // Create player at specific position
        const playerTexture = this.textures.exists('player') ? 'player' : 'player-temp';
        this.player = this.physics.add.sprite(400, 300, playerTexture);
        this.player.setScale(1);
        this.player.setCollideWorldBounds(true);
        this.player.setDepth(10);
        console.log('✅ Player created at:', 400, 300);

        this.chests = this.physics.add.staticGroup();

        const chestTexture = this.textures.exists('chest') ? 'chest' : 'chest-temp';

        const chest1 = this.chests.create(500, 400, chestTexture);
        chest1.setScale(1);
        chest1.setDepth(5);
        chest1.refreshBody();
        console.log('✅ Chest 1 created at:', 500, 400);

        const chest2 = this.chests.create(800, 600, chestTexture);
        chest2.setScale(1);
        chest2.setDepth(5);
        chest2.refreshBody();
        console.log('✅ Chest 2 created at:', 800, 600);

        this.enemies = this.physics.add.group();
        const goblinTexture = this.textures.exists('goblin') ? 'goblin' : 'goblin-temp';

        const goblin1 = this.enemies.create(200, 200, goblinTexture);
        goblin1.setScale(1);
        goblin1.setDepth(5);
        console.log('✅ Goblin 1 created at:', 200, 200);

        const goblin2 = this.enemies.create(600, 500, goblinTexture);
        goblin2.setScale(1);
        goblin2.setDepth(5);
        console.log('✅ Goblin 2 created at:', 600, 500);

        // Collisions
        this.physics.add.collider(this.player, this.chests);
        this.physics.add.collider(this.player, this.enemies);

        this.physics.add.overlap(this.player, this.chests, this.openChest, undefined, this);

        // Camera setup
        this.cameras.main.setBounds(0, 0, mapWidth, mapHeight);
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

        // World bounds
        this.physics.world.setBounds(0, 0, mapWidth, mapHeight);

        // Controls
        this.cursors = this.input.keyboard!.createCursorKeys();

            console.log('✅ Scene setup complete!');
    }

    openChest(player: any, chest: any) {
        if (chest.getData('opened')) return;

        chest.setData('opened', true);
        console.log('Chest opened!');

        const message = this.add.text(chest.x, chest.y - 50, 'Found treasure!', {
            color: '#ffff00',
            backgroundColor: '#000',
            padding: { x: 10, y: 5 },
            fontSize: '16px'
        }).setOrigin(0.5).setDepth(100);

        this.tweens.add({
            targets: message,
            alpha: 0,
            y: chest.y - 100,
            duration: 2000,
            onComplete: () => message.destroy()
        });
    }

    update() {
        if (!this.player || !this.player.body) return;

        const speed = 200;
        this.player.setVelocity(0);

        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-speed);
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(speed);
        }

        if (this.cursors.up.isDown) {
            this.player.setVelocityY(-speed);
        } else if (this.cursors.down.isDown) {
            this.player.setVelocityY(speed);
        }

        // Normalize diagonal movement
        if (this.player.body!.velocity.x !== 0 && this.player.body!.velocity.y !== 0) {
            this.player.setVelocity(
                this.player.body!.velocity.x * 0.7,
                this.player.body!.velocity.y * 0.7
            );
        }
    }
}

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1024,
    height: 768,
    scene: GameScene,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: true
        }
    },
    pixelArt: true,
};

new Phaser.Game(config);