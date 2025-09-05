const dayjs = require('dayjs');
const localizedFormat = require('dayjs/plugin/localizedFormat');
require('dayjs/locale/fr');
dayjs.extend(localizedFormat);
dayjs.locale('fr');

function formatDate(dateStr) {
    return dayjs(dateStr).format('DD/MM/YYYY');
}

module.exports = { formatDate };
