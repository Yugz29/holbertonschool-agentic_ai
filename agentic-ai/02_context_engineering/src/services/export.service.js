const userRepository = require('../repositories/user.repository');

class ExportService {
    async exportUserProfile(email, format) {
        const user = userRepository.findByEmail(email);
        if (!user) {
            throw new Error("Utilisateur introuvable dans le système");
        }

        if (format !== 'json' && format !== 'csv') {
            throw new Error("Format non supporté");
        }

        if (format === 'json') {
            return JSON.stringify(user);
        }

        const escapeCsv = (value) => {
            const stringValue = String(value);
            if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                return '"' + stringValue.replace(/"/g, '""') + '"';
            }
            return stringValue;
        };

        const headers = Object.keys(user);
        const values = headers.map((header) => escapeCsv(user[header]));
        return headers.join(',') + '\n' + values.join(',');
    }
}

module.exports = new ExportService();
