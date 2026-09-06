const fs = require('fs');
let code = fs.readFileSync('src/components/QrisPaymentModal.tsx', 'utf8');

const target = `
          </div>
        )}
      </div>
    </div>
  );
};
`;

const replacement = `
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/QrisPaymentModal.tsx', code);
