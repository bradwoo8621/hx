import {customAlphabet, nanoid} from 'nanoid';
import {UTCDate} from './date';

const nanoIdAZ09 = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 10);

export const createIdAZ09 = (options?: { prefix?: string, timestamp?: boolean, joiner?: string }) => {
	const {prefix, timestamp = true, joiner = '@'} = options ?? {};
	return [
		(prefix == null || prefix.length === 0) ? (void 0) : prefix,
		nanoIdAZ09(),
		timestamp ? UTCDate.now().getTime() : (void 0)
	].filter(x => x != null).join(joiner);
};

export const random10 = () => nanoid(10);