const fs = require('fs');
let code = fs.readFileSync('firestore.rules', 'utf8');

const target = `    match /staff/{staffId} {
      allow read, write: if true;
    }
  }
}`;

const replacement = `    match /staff/{staffId} {
      allow read, write: if true;
    }
    // Faqs: Allow read and write
    match /faqs/{faqId} {
      allow read, write: if true;
    }
  }
}`;

code = code.replace(target, replacement);
fs.writeFileSync('firestore.rules', code);
