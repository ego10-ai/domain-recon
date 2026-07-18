// tab routing 
const navLinks = document.querySelectorAll('.nav-link');
const tabCntents = document.querySelectorAll('.tab-content');

navLinks.forEach(link => {
    link.addEventListener('click', () => {

        // 1. Remove active class from all links
        navLinks.forEach(nav => nav.classList.remove('active'));
        tabCntents.forEach(tab => tab.classList.remove('active'));

        // 2. Add active class to the clicked link
        link.classList.add('active');

        // 3. find the corresponding tab
        const targetId = link.getAttribute('data-tab');
        document.getElementById(targetId).classList.add('active');
    });
});





// domain-input login 

document.getElementById('start-button').addEventListener('click', async () => {
    const targetInput = document.getElementById('domain-input').value.trim();
    const output = document.getElementById('outputBox');
    const scanBtn = document.getElementById('start-button');
    
    if (targetInput === '') {
        output.style.display = 'block';
        output.innerHTML = '<div class="error-msg">[!] Error: No target domain specified.</div>';
        return;
    }


  
    //  input to get just the domain by cleaning up the input and removing any protocol or subdomain prefixes
    const cleanTarget = targetInput.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0];
  
    output.style.display = 'block';
    scanBtn.innerText = 'SCANNING...';
    scanBtn.disabled = true;
    


    //  the terminal header setup
    output.innerHTML = `
        <div class="scan-header">
            [+] INITIALIZING RECON FOR: <span class="highlight">${cleanTarget}</span><br>
            [+] CONNECTING TO SECURE GATEWAY...
        </div>
    `;
  
    const recordTypes = ['A', 'AAAA', 'MX', 'TXT', 'NS'];
    
    try {
        let resultsFound = false;
  
        for (const type of recordTypes) {
            const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${cleanTarget}&type=${type}`, {
                headers: { 'Accept': 'application/dns-json' }
            });
  
            if (!response.ok) throw new Error(`Gateway returned status ${response.status}`);
            const data = await response.json();
            
            if (data.Answer && data.Answer.length > 0) {
                resultsFound = true;
                
                // Build this specific record type for recon 
                let blockHTML = `<div class="record-block">`;
                blockHTML += `<div class="record-type">[ ${type} RECORDS ]</div>`;
                
                data.Answer.forEach(record => {
                    blockHTML += `
                        <div class="record-row">
                            <span class="ttl">TTL: ${record.TTL}</span> 
                            <span class="data">${record.data}</span>
                        </div>
                    `;
                });
                
                blockHTML += `</div>`;
                output.innerHTML += blockHTML; // Inject the block into the terminal
            }
        }
  
        if (!resultsFound) {
            output.innerHTML += '<div class="error-msg">[-] Scan finished. No exposed records discovered.</div>';
        }
  
    } catch (error) {
        output.innerHTML += `<div class="error-msg">[!] Network Error: Unable to fetch records.<br>Reason: ${error.message}</div>`;
    } finally {
        scanBtn.innerHTML = 'INITIALIZE SCAN &rarr;';
        scanBtn.disabled = false;
    }
});






