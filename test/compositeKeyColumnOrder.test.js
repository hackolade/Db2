const { describe, it } = require('node:test');
const assert = require('node:assert');
const {
	getModifyUkConstraintsScriptDtos,
} = require('../forward_engineering/alterScript/alterScriptHelpers/entityHelpers/uniqueKeyHelper');
const {
	getModifyPkConstraintsScriptDtos,
} = require('../forward_engineering/alterScript/alterScriptHelpers/entityHelpers/primaryKeyHelper');

const properties = {
	a: { GUID: 'guid-a', isActivated: true },
	b: { GUID: 'guid-b', isActivated: true },
	c: { GUID: 'guid-c', isActivated: true },
	d: { GUID: 'guid-d', isActivated: true },
};

const keysInReverseTableOrder = [{ keyId: 'guid-c' }, { keyId: 'guid-a' }, { keyId: 'guid-removed' }];

const getCollection = keyCompMod => ({
	compMod: { keyspaceName: 'S', isActivated: { new: true }, bucketProperties: { isActivated: true } },
	role: {
		code: 'T',
		isActivated: true,
		properties,
		compMod: keyCompMod,
	},
});

const getScripts = dtos => dtos.flatMap(({ scripts }) => scripts.map(({ script }) => script)).join('\n');

describe('Composite keys in ALTER scripts', () => {
	it('lists unique key columns in key order, not table order', () => {
		const collection = getCollection({
			uniqueKey: {
				old: [],
				new: [{ constraintName: 'uk_t', compositeUniqueKey: keysInReverseTableOrder }],
			},
		});

		const script = getScripts(getModifyUkConstraintsScriptDtos(collection));

		assert.match(script, /UNIQUE \("c", "a"\);/u);
	});

	it('lists primary key columns in key order, not table order', () => {
		const collection = getCollection({
			primaryKey: {
				old: [],
				new: [{ constraintName: 'pk_t', compositePrimaryKey: keysInReverseTableOrder }],
			},
		});

		const script = getScripts(getModifyPkConstraintsScriptDtos(collection));

		assert.match(script, /PRIMARY KEY \("c", "a"\);/u);
	});
});
