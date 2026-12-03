mod model;
use crate::model::{Counter, identity};

macro_rules! result {
    ($value:expr) => {
        $value
    };
}

pub fn sample(value: i32) -> i32 {
    let counter = Counter::new(value);
    result!(identity(counter.get()))
}

#[cfg(test)]
mod tests {
    use super::sample;

    #[test]
    fn preserves_value() {
        assert_eq!(sample(7), 7);
    }
}
