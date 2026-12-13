const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const statusEl = document.getElementById('status');
document.querySelectorAll('button[data-product]').forEach((button) => {
  button.addEventListener('click', async () => {
    if (!tg?.initData) {
      statusEl.textContent = 'Please open this store from the Telegram bot, not in a regular browser.';
      return;
    }
    button.disabled = true;
    statusEl.textContent = 'Preparing your secure Telegram Stars invoice…';
    try {
      const response = await fetch('/api/create-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: button.dataset.product, initData: tg.initData })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not start payment.');
      tg.openInvoice(data.invoiceUrl, (result) => {
        if (result === 'paid') statusEl.textContent = 'Payment successful! The bot will send your package in this chat.';
        else if (result === 'failed') statusEl.textContent = 'Payment failed. Please try again.';
        else statusEl.textContent = 'Payment was not completed.';
      });
    } catch (error) {
      statusEl.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
});