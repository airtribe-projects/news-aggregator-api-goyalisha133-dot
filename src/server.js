const app = require('../app');
const config = require('./config');

app.listen(config.port, (err) => {
    if (err) {
        return console.log('Something bad happened', err);
    }
    console.log(`Server is listening on ${config.port}`);
});
