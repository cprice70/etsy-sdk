# @cprice70/etsy-sdk

Shared Etsy API client and validation library for etsy-cli, MCP server, and web applications.

## Installation

```bash
npm install @cprice70/etsy-sdk
```

## Usage

```typescript
import { EtsyClient, validatePrice, validateTags } from '@cprice70/etsy-sdk';

const client = new EtsyClient({
  clientId: 'your-client-id',
  apiKey: 'your-keystring',
  sharedSecret: 'your-secret',
  accessToken: 'token...',
  refreshToken: 'refresh...'
});

const result = await client.call('GET', '/application/listings/123', {});
```

## License

MIT
