require('dotenv').config();
const { Client, GatewayIntentBits, Collection, REST, Routes, Events, MessageFlags } = require('discord.js');
const fs = require('fs');
const path = require('path');
const startWebPanel = require('./web/server');

const TOKEN = process.env.BOT_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

client.commands = new Collection();
const commandsArray = [];

// Komutları Yükleme
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        commandsArray.push(command.data.toJSON());
    }
}

// Eventleri Yükleme
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event && event.name) {
        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args, client));
        } else {
            client.on(event.name, (...args) => event.execute(...args, client));
        }
    }
}

// Bot Hazır Olduğunda (ClientReady kullanıldı)
client.once(Events.ClientReady, async () => {
    console.log(`[BOT] ${client.user.tag} olarak giriş yapıldı!`);
    
    // Slash komutlarını Discord'a kaydetme
    const rest = new REST({ version: '10' }).setToken(TOKEN);
    try {
        console.log('Slash (/) komutları yükleniyor...');
        await rest.put(
            Routes.applicationCommands(CLIENT_ID),
            { body: commandsArray },
        );
        console.log('Slash (/) komutları başarıyla yüklendi.');
    } catch (error) {
        console.error('Komutlar yüklenirken hata:', error);
    }

    // Web Panelini Başlat
    startWebPanel(client);
});

// Slash Komutlarını Dinleme
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        try {
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ content: 'Komut çalıştırılırken bir hata oluştu!', flags: MessageFlags.Ephemeral });
            } else {
                await interaction.reply({ content: 'Komut çalıştırılırken bir hata oluştu!', flags: MessageFlags.Ephemeral });
            }
        } catch (e) {} // Hata mesajı gönderilirken de hata çıkarsa (örn: etkileşim süresi dolmuşsa) botun çökmesini engelle
    }
});

client.login(TOKEN);
