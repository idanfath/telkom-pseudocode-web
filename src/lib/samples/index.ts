export interface Sample {
	id: string;
	title: string;
	summary: string;
	code: string;
	input?: string;
}

const files = import.meta.glob('./*.pseudo', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

const specs: Omit<Sample, 'code'>[] = [
	{
		id: 'hello',
		title: 'Hello',
		summary: 'Asks for your name with input() and prints a greeting.',
		input: 'Budi'
	},
	{
		id: 'input',
		title: 'Input',
		summary: 'Reads two integers and prints their sum, difference, product, div, and mod.',
		input: '17\n5'
	},
	{
		id: 'control',
		title: 'Control flow',
		summary: 'Demonstrates if/else if, case, for, while, and repeat-until loops.'
	},
	{
		id: 'arrays',
		title: 'Arrays',
		summary: 'Fills an integer array, sums its elements, and finds the maximum value.'
	},
	{
		id: 'strings',
		title: 'Strings',
		summary: 'Shows string length, character indexing, character replacement, and concatenation.'
	},
	{
		id: 'structs',
		title: 'Structs',
		summary: 'Defines a record type with fields and stores multiple records in an array.'
	},
	{
		id: 'procedures',
		title: 'Procedures',
		summary: 'Passes variables by reference using in/out parameters to swap and increment values.'
	},
	{
		id: 'recursion',
		title: 'Recursion',
		summary: 'Computes factorial and Fibonacci numbers using recursive functions.'
	},
	{
		id: 'linkedlist',
		title: 'Linked list',
		summary: 'Builds a singly linked list with allocate, traverses and searches it, and frees all nodes.'
	}
];

function loadCode(id: string): string {
	const code = files[`./${id}.pseudo`];
	if (code === undefined) {
		throw new Error(`Missing sample file: ./${id}.pseudo`);
	}
	return code;
}

export const samples: Sample[] = specs.map((spec) => ({
	...spec,
	code: loadCode(spec.id)
}));

export function getSample(id: string): Sample | undefined {
	return samples.find((sample) => sample.id === id);
}
