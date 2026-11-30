// scripts/installArgos.js
const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

function checkPython() {
    try {
        execSync('python3 --version', { stdio: 'pipe' });
        return 'python3';
    } catch (error) {
        try {
            execSync('python --version', { stdio: 'pipe' });
            return 'python';
        } catch (error) {
            return null;
        }
    }
}

function checkArgosTranslate() {
    try {
        execSync('argos-translate --help', { stdio: 'pipe' });
        return true;
    } catch (error) {
        return false;
    }
}

function installArgosTranslate() {
    const python = checkPython();

    if (!python) {
        console.error('Python tidak ditemukan. Silakan install Python terlebih dahulu.');
        process.exit(1);
    }

    console.log('Menginstall Argos Translate...');

    try {
        // Install Argos Translate menggunakan pip
        if (process.platform === 'win32') {
            execSync('pip install argostranslate', { stdio: 'inherit' });
        } else {
            execSync('pip3 install argostranslate', { stdio: 'inherit' });
        }

        console.log('Argos Translate berhasil diinstall!');
        return true;
    } catch (error) {
        console.error('Gagal menginstall Argos Translate:', error.message);
        return false;
    }
}

function installLanguages() {
    console.log('Menginstall bahasa English dan Indonesian...');

    try {
        // Script Python untuk install bahasa
        const installScript = `
import argostranslate.package
import argostranslate.translate

# Update package index
print("Updating package index...")
argostranslate.package.update_package_index()

# Check available packages
print("Mengecek package yang tersedia...")
available_packages = argostranslate.package.get_available_packages()

# Install English to Indonesian
print("Mencari package English to Indonesian...")
en_to_id_package = None
for pkg in available_packages:
    if pkg.from_code == 'en' and pkg.to_code == 'id':
        en_to_id_package = pkg
        break

if en_to_id_package:
    print(f"Menemukan package: {en_to_id_package}")
    print("Menginstall English to Indonesian...")
    argostranslate.package.install_from_path(en_to_id_package.download())
    print("Package English to Indonesian berhasil diinstall!")
else:
    print("Package English to Indonesian tidak ditemukan")

# Install Indonesian to English
print("Mencari package Indonesian to English...")
id_to_en_package = None
for pkg in available_packages:
    if pkg.from_code == 'id' and pkg.to_code == 'en':
        id_to_en_package = pkg
        break

if id_to_en_package:
    print(f"Menemukan package: {id_to_en_package}")
    print("Menginstall Indonesian to English...")
    argostranslate.package.install_from_path(id_to_en_package.download())
    print("Package Indonesian to English berhasil diinstall!")
else:
    print("Package Indonesian to English tidak ditemukan")

print("Installasi bahasa selesai!")
`;

        // Tulis script ke file temporary
        const tempScriptPath = path.join(__dirname, 'install_languages.py');
        fs.writeFileSync(tempScriptPath, installScript);

        // Jalankan script Python
        const python = checkPython();
        execSync(`${python} "${tempScriptPath}"`, { stdio: 'inherit' });

        // Hapus file temporary
        fs.unlinkSync(tempScriptPath);

        return true;
    } catch (error) {
        console.error('Gagal menginstall bahasa:', error.message);
        return false;
    }
}

function checkLanguagesInstalled() {
    try {
        console.log('Mengecek bahasa yang terinstall...');

        const checkScript = `
import argostranslate.translate

installed_languages = argostranslate.translate.get_installed_languages()
print("Bahasa yang terinstall:")
for lang in installed_languages:
    print(f"  - {lang.code} ({lang.name})")

# Check if English and Indonesian are available
en_installed = any(lang.code == 'en' for lang in installed_languages)
id_installed = any(lang.code == 'id' for lang in installed_languages)

print(f"English installed: {en_installed}")
print(f"Indonesian installed: {id_installed}")
`;

        const tempScriptPath = path.join(__dirname, 'check_languages.py');
        fs.writeFileSync(tempScriptPath, checkScript);

        const python = checkPython();
        const result = execSync(`${python} "${tempScriptPath}"`, {
            encoding: 'utf-8'
        });

        fs.unlinkSync(tempScriptPath);

        return result.includes('English installed: True') &&
            result.includes('Indonesian installed: True');
    } catch (error) {
        console.error('Gagal mengecek bahasa:', error.message);
        return false;
    }
}

function testTranslation() {
    try {
        console.log('Testing terjemahan...');

        // Test English to Indonesian
        const testResult = execSync('argos-translate --from en --to id "You are the best"', {
            encoding: 'utf-8'
        });

        console.log('Test terjemahan: "You are the best" ->', testResult.trim());
        return true;
    } catch (error) {
        console.error('Test terjemahan gagal:', error.message);
        return false;
    }
}

// Main execution
try {
    console.log('=== Installasi Argos Translate dan Bahasa ===');

    // Check Python
    const python = checkPython();
    if (!python) {
        console.error('ERROR: Python tidak ditemukan. Silakan install Python 3.7+ terlebih dahulu.');
        process.exit(1);
    }
    console.log(`Python ditemukan: ${python}`);

    // Check atau install Argos Translate
    let argosInstalled = checkArgosTranslate();
    if (!argosInstalled) {
        console.log('Argos Translate tidak ditemukan, melakukan installasi...');
        argosInstalled = installArgosTranslate();
    } else {
        console.log('Argos Translate sudah terinstall!');
    }

    if (!argosInstalled) {
        console.error('Gagal menginstall Argos Translate');
        process.exit(1);
    }

    // Check atau install bahasa
    const languagesInstalled = checkLanguagesInstalled();
    if (!languagesInstalled) {
        console.log('Bahasa tidak lengkap, melakukan installasi...');
        installLanguages();
    } else {
        console.log('Bahasa sudah terinstall dengan lengkap!');
    }

    // Verifikasi final
    console.log('\n=== Verifikasi Final ===');
    const finalCheck = checkLanguagesInstalled();
    if (finalCheck) {
        console.log('✅ Semua bahasa berhasil diinstall!');

        // Test terjemahan
        testTranslation();
    } else {
        console.log('❌ Beberapa bahasa mungkin gagal diinstall');
        console.log('Silakan coba jalankan script ini lagi atau install manual:');
        console.log('pip install argostranslate');
        console.log('python -c "import argostranslate.package; argostranslate.package.update_package_index()"');
    }

} catch (error) {
    console.error('Error selama installasi:', error);
    process.exit(1);
}
